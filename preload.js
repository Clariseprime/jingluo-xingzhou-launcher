const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  launch: (u, m, a) => ipcRenderer.invoke('launch', u, m, a),
  serverStatus: a => ipcRenderer.invoke('server-status', a),
  installed: () => ipcRenderer.invoke('installed'),
  downloadGame: () => ipcRenderer.invoke('download-game'),
  update: kind => ipcRenderer.invoke('update', kind),
  checkUpdates: () => ipcRenderer.invoke('check-updates'),
  applySkin: (s, u) => ipcRenderer.invoke('apply-skin', s, u),
  restart: () => ipcRenderer.invoke('restart'),
  winControl: a => ipcRenderer.invoke('win-control', a),
  onProgress: cb => ipcRenderer.on('download-progress', (_, p) => cb(p)),
  onGameExit: cb => ipcRenderer.on('game-exit', () => cb())
});
