// electron/preload.cjs
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("oscTimerAPI", {
    // -------------------------
    // Timer: подписка на тики
    // -------------------------
    onTick: (callback) => {
        ipcRenderer.removeAllListeners("timer:tick");
        ipcRenderer.on("timer:tick", (_event, state) => {
            callback(state);
        });
    },

    // -------------------------
    // Timer: команды
    // -------------------------
    startCountup: () => {
        ipcRenderer.send("timer:startCountup");
    },

    startCountdown: (durationMs) => {
        ipcRenderer.send("timer:startCountdown", durationMs);
    },

    stop: () => {
        ipcRenderer.send("timer:stop");
    },

    reset: () => {
        ipcRenderer.send("timer:reset");
    },

    setExternalValue: (ms) => {
        ipcRenderer.send("timer:setExternalValue", ms);
    },

    setPreset: (payload) => {
        ipcRenderer.send("timer:setPreset", payload);
    },

    setCountdownDuration: (durationMs) => {
        ipcRenderer.send("timer:setCountdownDuration", durationMs);
    },

    // -------------------------
    // Display config
    // -------------------------
    setDisplayConfig: (partialConfig) => {
        ipcRenderer.send("display:setConfig", partialConfig);
    },
    onDisplayConfig: (callback) => {
        ipcRenderer.removeAllListeners("display:config");
        ipcRenderer.on("display:config", (_event, cfg) => {
            callback(cfg);
        });
    },

    // -------------------------
    // OSC config + monitor
    // -------------------------
    setOscConfig: (partialConfig) => {
        ipcRenderer.send("osc:setConfig", partialConfig);
    },

    onOscConfig: (callback) => {
        ipcRenderer.removeAllListeners("osc:config");
        ipcRenderer.on("osc:config", (_event, cfg) => {
            callback(cfg);
        });
    },

    onOscLog: (callback) => {
        ipcRenderer.removeAllListeners("osc:log");
        ipcRenderer.on("osc:log", (_event, log) => {
            callback(log);
        });
    },

    clearOscLog: () => {
        ipcRenderer.send("osc:clearLog");
    },

    // -------------------------
    // HTTP server config
    // -------------------------
    setHttpConfig: (config) => {
        // { enabled: boolean, port: number }
        ipcRenderer.send("http:setConfig", config);
    },

    onHttpConfig: (callback) => {
        ipcRenderer.removeAllListeners("http:config");
        ipcRenderer.on("http:config", (_event, cfg) => {
            callback(cfg);
        });
    },
});
