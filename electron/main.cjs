const { app, BrowserWindow, ipcMain, clipboard, shell, session } = require('electron');
const path = require('path');
const { getSystemSpecs, getLiveMetrics } = require('./hardware.cjs');
const { startSensorBridge, stopSensorBridge } = require('./sensorBridge.cjs');

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1220,
    height: 800,
    minWidth: 960,
    minHeight: 660,
    frame: false,
    backgroundColor: '#F6F8FC',
    title: 'SpecSpark — PC Health & Specs',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const devUrl = process.env.VITE_DEV_SERVER_URL;
  if (devUrl) {
    mainWindow.loadURL(devUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

ipcMain.handle('hw:get-specs', async () => {
  return await getSystemSpecs();
});

ipcMain.handle('hw:get-live', async () => {
  return await getLiveMetrics();
});

ipcMain.handle('app:copy', (_event, text) => {
  clipboard.writeText(String(text || ''));
  return true;
});

ipcMain.handle('app:open-external', async (_event, url) => {
  if (typeof url === 'string' && /^(https?:|mailto:)/i.test(url)) {
    await shell.openExternal(url);
    return true;
  }
  return false;
});

ipcMain.handle('app:clear-cache', async () => {
  try {
    await session.defaultSession.clearCache();
    await session.defaultSession.clearStorageData({ storages: ['cachestorage', 'shadercache'] });
    return true;
  } catch {
    return false;
  }
});

ipcMain.handle('app:version', () => app.getVersion());

ipcMain.handle('app:window', (_event, action) => {
  if (!mainWindow) return;
  if (action === 'minimize') mainWindow.minimize();
  else if (action === 'maximize') {
    if (mainWindow.isMaximized()) mainWindow.unmaximize();
    else mainWindow.maximize();
  } else if (action === 'close') mainWindow.close();
});

app.whenReady().then(() => {
  startSensorBridge();
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  stopSensorBridge();
  if (process.platform !== 'darwin') app.quit();
});
