const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('specspark', {
  getSystemSpecs: () => ipcRenderer.invoke('hw:get-specs'),
  getLiveMetrics: () => ipcRenderer.invoke('hw:get-live'),
  copyText: (text) => ipcRenderer.invoke('app:copy', text),
  openExternal: (url) => ipcRenderer.invoke('app:open-external', url),
  clearCache: () => ipcRenderer.invoke('app:clear-cache'),
  getVersion: () => ipcRenderer.invoke('app:version'),
  windowControl: (action) => ipcRenderer.invoke('app:window', action),
});
