const { contextBridge, ipcRenderer } = require('electron');

const on = (channel) => (fn) => ipcRenderer.on(channel, (_e, data) => fn(data));

contextBridge.exposeInMainWorld('desktop', {
  platform: process.platform,
  ready: () => ipcRenderer.send('pet:ready'),
  move: (x, y) => ipcRenderer.send('pet:move', x, y),
  hit: (hit) => ipcRenderer.send('pet:hit', hit),
  shape: (rects) => ipcRenderer.send('pet:shape', rects),
  menu: () => ipcRenderer.send('pet:menu'),
  drunk: (value) => ipcRenderer.send('pet:drunk', value),
  onConfig: on('pet:config'),
  onDisplays: on('pet:displays'),
  onCursor: on('pet:cursor'),
  onAction: on('pet:action'),
});
