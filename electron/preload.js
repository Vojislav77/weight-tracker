const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('weightTrackerApi', {
  isElectron: true,
  setThemeBackground: (theme) => ipcRenderer.invoke('window:setThemeBackground', theme),
});
