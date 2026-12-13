const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('remindAPI', Object.freeze({
  getCommunityCatalog: () => ipcRenderer.invoke('remind:community-catalog'),
  selectDocument: () => ipcRenderer.invoke('remind:select-document'),
  selectAudio: () => ipcRenderer.invoke('remind:select-audio'),
  readAudio: payload => ipcRenderer.invoke('remind:read-audio', payload),
  deleteAudio: payload => ipcRenderer.invoke('remind:delete-audio', payload),
  scheduleFsrsReview: payload => ipcRenderer.invoke('remind:fsrs-review', payload),
  generateOffline: payload => ipcRenderer.invoke('remind:generate-offline', payload),
  checkOllama: () => ipcRenderer.invoke('remind:ollama-status'),
  pullOllamaModel: model => ipcRenderer.invoke('remind:ollama-pull', { model }),
  generateWithOllama: payload => ipcRenderer.invoke('remind:generate-ollama', payload),
  onOcrProgress: callback => {
    const listener = (_event, progress) => callback(progress);
    ipcRenderer.on('remind:ocr-progress', listener);
    return () => ipcRenderer.removeListener('remind:ocr-progress', listener);
  },
  onOllamaProgress: callback => {
    const listener = (_event, progress) => callback(progress);
    ipcRenderer.on('remind:ollama-progress', listener);
    return () => ipcRenderer.removeListener('remind:ollama-progress', listener);
  }
}));
