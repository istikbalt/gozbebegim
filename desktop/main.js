const { app, BrowserWindow, shell } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 850,
    minWidth: 1000,
    minHeight: 650,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    },
    title: "Gözbebeğim - Çocuk Hediye Listesi"
  });

  // Load the local index.html directly from the frontend directory
  win.loadFile(path.join(__dirname, '..', 'frontend', 'index.html'));

  // Open external links (e.g. Trendyol, Amazon, Google Maps) in default system browser instead of inside the electron window
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
