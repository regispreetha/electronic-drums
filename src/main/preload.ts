import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Store operations
  storeGet: (key: string) => ipcRenderer.invoke('store-get', key),
  storeSet: (key: string, value: any) => ipcRenderer.invoke('store-set', key, value),
  storeDelete: (key: string) => ipcRenderer.invoke('store-delete', key),
  storeClear: () => ipcRenderer.invoke('store-clear'),

  // File operations
  loadDrumKit: (filePath: string) => ipcRenderer.invoke('load-drum-kit', filePath),
  saveDrumKit: (filePath: string, data: any) =>
    ipcRenderer.invoke('save-drum-kit', filePath, data),
  exportRecording: (filePath: string, blob: Blob) =>
    ipcRenderer.invoke('export-recording', filePath, blob),
});

// TypeScript declaration for window object
declare global {
  interface Window {
    electronAPI: {
      storeGet: (key: string) => Promise<any>;
      storeSet: (key: string, value: any) => Promise<void>;
      storeDelete: (key: string) => Promise<void>;
      storeClear: () => Promise<void>;
      loadDrumKit: (filePath: string) => Promise<any>;
      saveDrumKit: (filePath: string, data: any) => Promise<boolean>;
      exportRecording: (filePath: string, blob: Blob) => Promise<boolean>;
    };
  }
}
