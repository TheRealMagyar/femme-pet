const { contextBridge, ipcRenderer, webUtils } = require('electron');

const on = (channel) => (fn) => ipcRenderer.on(channel, (_e, ...data) => fn(...data));

contextBridge.exposeInMainWorld('desktop', {
  platform: process.platform,
  ready: () => ipcRenderer.send('pet:ready'),
  move: (x, y) => ipcRenderer.send('pet:move', x, y),
  hit: (hit) => ipcRenderer.send('pet:hit', hit),
  shape: (rects) => ipcRenderer.send('pet:shape', rects),
  menu: () => ipcRenderer.send('pet:menu'),
  drunk: (value) => ipcRenderer.send('pet:drunk', value),
  voice: (id) => ipcRenderer.invoke('pet:voice', id),
  song: (id) => ipcRenderer.invoke('pet:song', id),
  songEnded: () => ipcRenderer.send('pet:songEnded'),
  songFailed: (id) => ipcRenderer.send('pet:songFailed', id),
  addSong: (file) => ipcRenderer.send('pet:addSong', webUtils.getPathForFile(file)),
  stage: (frame) => ipcRenderer.send('pet:stage', frame),
  onStage: on('stage:frame'),
  onConfig: on('pet:config'),
  onDisplays: on('pet:displays'),
  onCursor: on('pet:cursor'),
  onAction: on('pet:action'),
  onMusic: on('pet:music'),
});
