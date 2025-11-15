// electron/preload.cjs
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('oscTimerAPI', {
    // подписка на тики
    onTick: (callback) => {
        // на всякий случай чистим старые слушатели, чтобы не было дублей при HMR
        ipcRenderer.removeAllListeners('timer:tick');
        ipcRenderer.on('timer:tick', (_event, state) => {
            callback(state);
        });
    },

    // команды
    startCountup: () => {
        ipcRenderer.send('timer:startCountup');
    },
    startCountdown: (durationMs) => {
        ipcRenderer.send('timer:startCountdown', durationMs);
    },
    stop: () => {
        ipcRenderer.send('timer:stop');
    },
    reset: () => {
        ipcRenderer.send('timer:reset');
    },
    setExternalValue: (ms) => {
        ipcRenderer.send('timer:setExternalValue', ms);
    },

    setDisplayConfig: (partialConfig) => {
        ipcRenderer.send('display:setConfig', partialConfig);
    },

    setPreset: (payload) => {
        ipcRenderer.send('timer:setPreset', payload);
    },
});
