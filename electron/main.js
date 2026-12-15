const { app, BrowserWindow, ipcMain, Menu, session } = require('electron');
const fs = require('fs');
const path = require('path');

let mainWindow = null;

function resolveAssetPath(filename) {
  const candidates = [
    path.join(__dirname, '..', filename),
    path.join(process.resourcesPath || '', filename),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return candidates[0];
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 920,
    minWidth: 460,
    minHeight: 600,
    title: 'Weight Tracker',
    icon: resolveAssetPath(process.platform === 'win32' ? 'icon.ico' : 'icon.png'),
    backgroundColor: '#EEF2F5',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  Menu.setApplicationMenu(null);

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.loadFile(path.join(__dirname, '..', 'index.html'));

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.setAppUserModelId('com.vojislav77.weighttracker');

  app.whenReady().then(async () => {
    try {
      await session.defaultSession.clearStorageData({
        storages: ['serviceworkers', 'cachestorage'],
      });
    } catch (err) {
      console.warn('Failed to clear service worker storage:', err);
    }

    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
      } else {
        mainWindow?.show();
      }
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}

ipcMain.handle('window:setThemeBackground', (_event, theme) => {
  if (!mainWindow) return;
  mainWindow.setBackgroundColor(theme === 'dark' ? '#171A1D' : '#EEF2F5');
});
