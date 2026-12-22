const { app, BrowserWindow, dialog, Menu, Tray, ipcMain, nativeImage, screen } = require('electron');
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
const VOLUMES = { Quiet: 0.25, Normal: 0.6, Loud: 1 };
const DEFAULTS = { size: 'medium', muted: false, chatty: true, effects: 'theme', volume: 0.6, drunk: 0, songs: [] };
const AUDIO = ['mp3', 'm4a', 'aac', 'flac', 'wav', 'ogg', 'opus'];
const DRINKS = { hellmouth: 'Hellmouth (light)', hellquila: 'Hellquila (strong)', hellspirytus: 'Hellspirytus (deadly)', water: 'Water' };
const SHOWS = {
  fingerguns: 'Finger guns',
  rally: 'Cheer me on',
  wheee: 'Wheee!',
  peace: 'Peace sign',
  heart: 'Heart hands',
  ponder: 'Think',
  smug: 'Look smug',
  shocked: 'Shocked',
  puffed: 'Pout',
  creepy: 'Creepy stare',
  closeup: 'Way too close',
  cackle: 'Mad laugh',
  slump: 'Slump down',
  flop: 'Flop on the floor',
  blob: 'Pink blob',
};
const INTRO = path.join(__dirname, 'renderer', 'music', 'intro.mp3');
const HAS_INTRO = fs.existsSync(INTRO);
// What is playing: null, 'intro' or 'house' for the built-in songs, or the path of an added one.
let playing = null;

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
  if (!Array.isArray(settings.songs)) settings.songs = [];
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

const send = (channel, ...data) => {
  if (win && !win.isDestroyed()) win.webContents.send(channel, ...data);
};
const sendConfig = () => {
  const { songs, ...config } = settings;
  send('pet:config', { ...config, scale: scale() });
};
const sendDisplays = () => send('pet:displays', screen.getAllDisplays().map((d) => d.workArea));

function start() {
  loadSettings();
  if (app.dock) app.dock.hide();

  createStage();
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
      autoplayPolicy: 'no-user-gesture-required',
    },
  });
  win.setAlwaysOnTop(true, 'floating');
  win.on('closed', () => app.quit());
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

  ipcMain.handle('pet:voice', async (_e, id) => {
    if (!/^[a-z]+-\d+$/.test(id)) return null;
    return readBytes(path.join(__dirname, 'renderer', 'voice', `${id}.wav`));
  });
  // Only songs the user has added can be read.
  ipcMain.handle('pet:song', (_e, id) => {
    if (id === 'intro') return readBytes(INTRO);
    return settings.songs.includes(id) ? readBytes(id) : null;
  });
  ipcMain.on('pet:songEnded', () => {
    if (playing === 'intro') {
      playSong('intro');
      return;
    }
    const next = (settings.songs.indexOf(playing) + 1) % settings.songs.length;
    playSong(settings.songs[next] ?? null);
  });
  ipcMain.on('pet:songFailed', (_e, id) => {
    playSong(null);
    dialog.showErrorBox('Femme Pet', `This song could not be played:\n${id ?? 'built-in track'}`);
  });
  ipcMain.on('pet:addSong', (_e, file) => addSongs([file]));

  ipcMain.on('pet:stage', (_e, frame) => showStage(frame));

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

// The stage: a second, click-through window over the whole display, behind her.
// It is created before hers and then only hidden: on Linux the order of creation is what keeps it below.
let stage;
let stageOn = false;
let stageTimer;

function createStage() {
  stage = new BrowserWindow({
    show: false,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    resizable: false,
    movable: false,
    hasShadow: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    focusable: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), backgroundThrottling: false, spellcheck: false },
  });
  stage.setIgnoreMouseEvents(true);
  // On macOS it gets the level right below hers.
  stage.setAlwaysOnTop(true, 'floating', process.platform === 'darwin' ? -1 : 0);
  if (process.platform === 'darwin') stage.setVisibleOnAllWorkspaces(true);
  stage.webContents.on('will-navigate', (e) => e.preventDefault());
  stage.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
}

function showStage(frame) {
  if (!frame) {
    if (!stageOn || stageTimer) return;
    stage.webContents.send('stage:frame', null);
    stageTimer = setTimeout(() => {
      stageTimer = null;
      stageOn = false;
      stage.hide();
      // Nothing keeps drawing while there is no show.
      stage.loadURL('about:blank').catch(() => {});
    }, 700);
    return;
  }
  clearTimeout(stageTimer);
  stageTimer = null;
  const area = screen.getDisplayNearestPoint({ x: Math.round(frame.x), y: Math.round(frame.y) }).workArea;
  const now = stage.getBounds();
  if (['x', 'y', 'width', 'height'].some((k) => now[k] !== area[k])) stage.setBounds(area);
  if (!stageOn) {
    stageOn = true;
    stage.loadFile(path.join(__dirname, 'renderer', 'stage.html')).then(() => {
      if (!stageOn) return;
      stage.showInactive();
      win.moveTop();
    }, (err) => console.error('No stage:', err.message));
  }
  stage.webContents.send('stage:frame', { ...frame, x: frame.x - area.x, y: frame.y - area.y });
}

async function readBytes(file) {
  try {
    const data = await fs.promises.readFile(file);
    return data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
  } catch {
    return null;
  }
}

function playSong(song) {
  playing = song;
  send('pet:music', song && { house: song === 'house', id: song });
  refreshTray();
}

function addSongs(files) {
  const songs = files.filter((f) => path.isAbsolute(f) && AUDIO.includes(path.extname(f).slice(1).toLowerCase()));
  if (!songs.length) return;
  change({ songs: [...new Set([...settings.songs, ...songs])] });
  playSong(songs[0]);
}

async function chooseSongs() {
  app.focus({ steal: true });
  const { filePaths } = await dialog.showOpenDialog({
    title: 'Choose songs for Femme to dance to',
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: 'Audio', extensions: AUDIO }],
  });
  addSongs(filePaths);
}

function buildMenu() {
  const act = (label, action, value) => ({ label, click: () => send('pet:action', action, value) });
  const radio = (label, checked, patch) => ({ label, type: 'radio', checked, click: () => change(patch) });
  const toggle = (label, key) => ({
    label, type: 'checkbox', checked: settings[key], click: () => change({ [key]: !settings[key] }),
  });
  const song = (label, id) => ({ label, type: 'checkbox', checked: playing === id, click: () => playSong(id) });
  return Menu.buildFromTemplate([
    { label: '🥃 Pour a drink', submenu: Object.entries(DRINKS).map(([id, name]) => act(name, 'offer', id)) },
    act('🍻 Shot rush! (5 in a row)', 'rush'),
    {
      label: '🎵 Music',
      submenu: [
        ...(HAS_INTRO ? [song('Drunken Goddess Reflux - Intro', 'intro')] : []),
        song('Last Call at the Bottomless Bar (built-in)', 'house'),
        ...settings.songs.map((file) => song(path.basename(file, path.extname(file)), file)),
        { type: 'separator' },
        { label: 'Add songs…', click: chooseSongs },
        { label: 'Stop', enabled: playing !== null, click: () => playSong(null) },
        {
          label: 'Remove all songs',
          enabled: settings.songs.length > 0,
          click: () => { if (settings.songs.includes(playing)) playSong(null); change({ songs: [] }); },
        },
        { type: 'separator' },
        ...Object.entries(VOLUMES).map(([label, volume]) => radio(label, settings.volume === volume, { volume })),
      ],
    },
    {
      label: '✨ Stage effects',
      submenu: [['For the intro song', 'theme'], ['For every song', 'all'], ['Off', 'off']]
        .map(([label, effects]) => radio(label, settings.effects === effects, { effects })),
    },
    { type: 'separator' },
    { label: '🎭 Show me…', submenu: Object.entries(SHOWS).map(([id, name]) => act(name, 'show', id)) },
    act('💗 Headpat', 'pet'),
    act('👋 Come here', 'come'),
    act('🪑 Sit down', 'sit'),
    act('💤 Go to sleep', 'sleep'),
    { type: 'separator' },
    {
      label: 'Size',
      submenu: [['Small', 'small'], ['Medium', 'medium'], ['Large', 'large']]
        .map(([label, size]) => radio(label, settings.size === size, { size })),
    },
    toggle('Talking', 'chatty'),
    toggle('Mute all sound', 'muted'),
    { type: 'separator' },
    { label: 'Unofficial fan work · Voice: VOICEVOX:四国めたん', enabled: false },
    { label: 'Quit', click: () => app.quit() },
  ]);
}
