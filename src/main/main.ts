import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import Store from 'electron-store';

// Enable hardware acceleration for better performance
app.commandLine.appendSwitch('enable-features', 'WebAudio');

const store = new Store();

let mainWindow: BrowserWindow | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 700,
    backgroundColor: '#1a1a1a',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    titleBarStyle: 'hidden',
    show: false,
  });

  // Load the app
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// App lifecycle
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

// IPC handlers for settings persistence
ipcMain.handle('store-get', async (_event, key: string) => {
  return store.get(key);
});

ipcMain.handle('store-set', async (_event, key: string, value: any) => {
  store.set(key, value);
});

ipcMain.handle('store-delete', async (_event, key: string) => {
  store.delete(key);
});

ipcMain.handle('store-clear', async () => {
  store.clear();
});

// File system handlers for drum kit management
ipcMain.handle('load-drum-kit', async (_event, filePath: string) => {
  const fs = require('fs').promises;
  try {
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to load drum kit:', error);
    throw error;
  }
});

ipcMain.handle('save-drum-kit', async (_event, filePath: string, data: any) => {
  const fs = require('fs').promises;
  try {
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Failed to save drum kit:', error);
    throw error;
  }
});

// Export recording handlers
ipcMain.handle('export-recording', async (_event, filePath: string, blob: Blob) => {
  const fs = require('fs').promises;
  try {
    const buffer = Buffer.from(await blob.arrayBuffer());
    await fs.writeFile(filePath, buffer);
    return true;
  } catch (error) {
    console.error('Failed to export recording:', error);
    throw error;
  }
});
