const { app, BrowserWindow, Menu, Tray, ipcMain, nativeImage, screen } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

const isLinux = process.platform === 'linux';

// Wayland does not let a window choose its own position, so the pet runs through XWayland there.
// The platform is picked before this file runs, hence the relaunch.
const needsX11 = isLinux && process.env.WAYLAND_DISPLAY && process.env.DISPLAY
  && !process.argv.some((a) => a.startsWith('--ozone-platform='));
if (needsX11) {
  const options = { args: ['--ozone-platform=x11', ...process.argv.slice(1)] };
  // Inside an AppImage the running binary sits in a mount that disappears on exit.
  if (process.env.APPIMAGE) options.execPath = process.env.APPIMAGE;
  app.relaunch(options);
  app.exit(0);
} else if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.whenReady().then(start);
  app.on('window-all-closed', () => app.quit());
}

// Size of the drawing area at 100%; must match the viewBox in character.js.
const VIEW = { w: 400, h: 690 };
const SIZES = { small: 0.42, medium: 0.58, large: 0.8 };
const DEFAULTS = { size: 'medium', muted: false, chatty: true, drunk: 0 };

let win;
let tray;
let settings;
let position = { x: 0, y: 0 };

const settingsFile = () => path.join(app.getPath('userData'), 'settings.json');

function loadSettings() {
  try {
    const saved = JSON.parse(fs.readFileSync(settingsFile(), 'utf8'));
    settings = { ...DEFAULTS, ...saved };
  } catch {
    settings = { ...DEFAULTS };
  }
  if (!SIZES[settings.size]) settings.size = DEFAULTS.size;
}

function saveSettings() {
  try {
    fs.writeFileSync(settingsFile(), JSON.stringify(settings));
  } catch (err) {
    console.error('Could not save settings:', err.message);
  }
}

const scale = () => SIZES[settings.size];
const windowSize = () => ({
  width: Math.round(VIEW.w * scale()),
  height: Math.round(VIEW.h * scale()),
});

const send = (channel, data) => {
  if (win && !win.isDestroyed()) win.webContents.send(channel, data);
};
const sendConfig = () => send('pet:config', { ...settings, scale: scale() });
const sendDisplays = () => send('pet:displays', screen.getAllDisplays().map((d) => d.workArea));

function start() {
  loadSettings();
  if (app.dock) app.dock.hide();

  win = new BrowserWindow({
    ...windowSize(),
    show: false,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    resizable: false,
    hasShadow: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    // Clicking the pet never takes the keyboard away from the app being used.
    focusable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      backgroundThrottling: false,
      spellcheck: false,
    },
  });
  win.setAlwaysOnTop(true, 'floating');
  if (!isLinux) win.setIgnoreMouseEvents(true);
  if (process.platform === 'darwin') win.setVisibleOnAllWorkspaces(true);

  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  ipcMain.on('pet:ready', () => {
    sendDisplays();
    sendConfig();
    win.showInactive();
  });
  ipcMain.on('pet:move', (_e, x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    position = { x: Math.round(x), y: Math.round(y) };
    // setBounds instead of setPosition: the latter makes the window grow at fractional DPI on Windows.
    win.setBounds({ ...position, ...windowSize() });
  });
  ipcMain.on('pet:hit', (_e, hit) => {
    if (!isLinux) win.setIgnoreMouseEvents(!hit);
  });
  ipcMain.on('pet:shape', (_e, rects) => {
    if (isLinux && Array.isArray(rects) && rects.length) win.setShape(rects);
  });
  ipcMain.on('pet:menu', () => buildMenu().popup({ window: win }));
  ipcMain.on('pet:drunk', (_e, value) => {
    if (Number.isFinite(value)) settings.drunk = value;
  });

  for (const event of ['display-added', 'display-removed', 'display-metrics-changed']) {
    screen.on(event, sendDisplays);
  }
  setInterval(() => {
    const c = screen.getCursorScreenPoint();
    send('pet:cursor', { x: c.x, y: c.y });
  }, 33);
  setInterval(saveSettings, 60_000);
  app.on('before-quit', saveSettings);

  const icon = nativeImage.createFromPath(path.join(__dirname, '..', 'build', 'icon.png'));
  try {
    tray = new Tray(icon.resize({ width: 18, height: 18 }));
    tray.setToolTip('Femme Pet');
    refreshTray();
  } catch (err) {
    // Some Linux desktops have no tray; the right-click menu holds the same items.
    console.error('No tray available:', err.message);
  }
}

function refreshTray() {
  if (tray) tray.setContextMenu(buildMenu());
}

function change(patch) {
  Object.assign(settings, patch);
  saveSettings();
  sendConfig();
  refreshTray();
}

function buildMenu() {
  const act = (label, action) => ({ label, click: () => send('pet:action', action) });
  const size = (label, key) => ({
    label, type: 'radio', checked: settings.size === key, click: () => change({ size: key }),
  });
  return Menu.buildFromTemplate([
    act('🥃 Adj neki egy felest', 'shot'),
    act('💧 Adj neki vizet', 'water'),
    act('💗 Simogasd meg', 'pet'),
    { type: 'separator' },
    act('🪑 Ülj le', 'sit'),
    act('💤 Aludj', 'sleep'),
    act('👋 Gyere ide', 'come'),
    { type: 'separator' },
    { label: 'Méret', submenu: [size('Kicsi', 'small'), size('Közepes', 'medium'), size('Nagy', 'large')] },
    { label: 'Beszólások', type: 'checkbox', checked: settings.chatty, click: () => change({ chatty: !settings.chatty }) },
    { label: 'Némítás', type: 'checkbox', checked: settings.muted, click: () => change({ muted: !settings.muted }) },
    { type: 'separator' },
    { label: 'Rajongói munka, nem hivatalos termék', enabled: false },
    { label: 'Kilépés', click: () => app.quit() },
  ]);
}
