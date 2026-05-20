const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const { autoUpdater } = require('electron-updater');
const log = require('electron-log');
const path = require('path');

// ---- Logging ----
log.transports.file.level = 'info';
autoUpdater.logger = log;

// ---- Updater behaviour ----
autoUpdater.autoDownload = true;
autoUpdater.autoInstallOnAppQuit = true;

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 640,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile('index.html');
}

app.whenReady().then(() => {
  createWindow();

  // Kick off an update check once the app is ready.
  // checkForUpdatesAndNotify() works in production builds only.
  // It is a no-op in `electron .` dev mode.
  autoUpdater.checkForUpdatesAndNotify();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// ---- Auto-updater events ----
autoUpdater.on('checking-for-update', () => {
  sendStatus('Checking for update...');
});

autoUpdater.on('update-available', (info) => {
  sendStatus(`Update available: v${info.version}`);
});

autoUpdater.on('update-not-available', () => {
  sendStatus('You are on the latest version.');
});

autoUpdater.on('error', (err) => {
  sendStatus(`Updater error: ${err == null ? 'unknown' : err.message}`);
});

autoUpdater.on('download-progress', (progress) => {
  sendStatus(
    `Downloading: ${Math.round(progress.percent)}% ` +
    `(${Math.round(progress.bytesPerSecond / 1024)} KB/s)`
  );
});

autoUpdater.on('update-downloaded', (info) => {
  sendStatus(`Update v${info.version} downloaded. Ready to install.`);
  dialog
    .showMessageBox(mainWindow, {
      type: 'info',
      title: 'Update Ready',
      message: `Version ${info.version} has been downloaded. Restart now to install?`,
      buttons: ['Restart now', 'Later'],
      defaultId: 0,
      cancelId: 1,
    })
    .then(({ response }) => {
      if (response === 0) autoUpdater.quitAndInstall();
    });
});

function sendStatus(text) {
  log.info(text);
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('update-status', text);
  }
}

// ---- IPC ----
ipcMain.handle('check-for-updates', () => autoUpdater.checkForUpdates());
ipcMain.handle('get-version', () => app.getVersion());
