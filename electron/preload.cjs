const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('remindAPI', Object.freeze({
  selectDocument: () => ipcRenderer.invoke('remind:select-document'),
  generateFlashcards: payload => ipcRenderer.invoke('remind:generate', payload)
}));
