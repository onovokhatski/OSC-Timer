// electron/main.cjs
process.env.ELECTRON_DISABLE_SECURITY_WARNINGS = "true";

const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const http = require("http");
const express = require("express");

const TimerEngine = require(path.join(__dirname, "timer", "timerEngine.cjs"));
const { createTimerWSServer } = require(path.join(__dirname, "wsServer.cjs"));
const { createOSCServer } = require(path.join(__dirname, "osc.cjs"));

const isDev = process.env.NODE_ENV === "development";

// ---------------------------
// Small helpers/constants
// ---------------------------
const TICK_MS = 100;

function isValidPort(n) {
    return typeof n === "number" && Number.isInteger(n) && n > 0 && n < 65536;
}

function sendToAllWindows(channel, payload) {
    BrowserWindow.getAllWindows().forEach((win) => {
        try {
            if (!win.isDestroyed()) {
                win.webContents.send(channel, payload);
            }
        } catch (e) {
            console.warn(`[IPC] Failed to send '${channel}' to window:`, e);
        }
    });
}

let mainWindow = null;
let timerEngine = null;
let tickInterval = null;
let wsServer = null;
let oscServer = null;
let httpServer = null;

// ---------------------------
// HTTP server config (for external timer-page)
// ---------------------------
let httpConfig = {
    enabled: true,
    port: 7010,
};

// ---------------------------
// OSC config + monitor state
// ---------------------------
let oscConfig = {
    localAddress: "0.0.0.0",
    localPort: 9000,
    remoteAddress: "127.0.0.1",
    remotePort: 9001,

    // outgoing custom text time (HH:)MM:SS
    outEnabled: false,
    outAddress: "/timer/text",
};

// ---------------------------
// OSC log buffer (for UI monitor)
// ---------------------------
let oscLog = [];
const OSC_LOG_LIMIT = 20;

// ---------------------------
// Display config (single source in main)
// ---------------------------
let displayConfig = {
    designId: "classic",
    theme: "dark",
    accentColor: "#00e0ff",
    size: "lg",
    label: "SHOW TIMER",
    showStatus: true,
    pageTransparent: false,
    digitColor: "#e5f9ff",
    fontFamily: undefined,
};

// ---------------------------
// Display config broadcast helper
// ---------------------------
function sendDisplayConfig() {
    sendToAllWindows("display:config", displayConfig);

    if (wsServer) {
        wsServer.broadcast({
            type: "config",
            config: displayConfig,
        });
    }
}

// ---------------------------
// Window
// ---------------------------
function sendInitialToWindow(win) {
    if (!win || win.isDestroyed()) return;

    if (timerEngine) {
        win.webContents.send("timer:tick", timerEngine.getState());
    }
    win.webContents.send("display:config", displayConfig);

    // send OSC config and current log buffer
    win.webContents.send("osc:config", oscConfig);
    win.webContents.send("osc:log", oscLog);

    // send HTTP server config
    win.webContents.send("http:config", httpConfig);
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1440,
        height: 1200,
        frame: false,
        titleBarStyle: "hiddenInset",
        icon: path.join(__dirname, "assets", "icon.png"),

        webPreferences: {
            preload: path.join(__dirname, "preload.cjs"),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });

    if (isDev) {
        mainWindow.loadURL("http://localhost:5173");
        mainWindow.webContents.openDevTools();
    } else {
        mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
    }

    mainWindow.webContents.on("did-finish-load", () => {
        sendInitialToWindow(mainWindow);
    });

    mainWindow.on("closed", () => {
        mainWindow = null;
    });

}

// ---------------------------
// HTTP server (for external timer-page)
// ---------------------------
function startHttpServer() {
    if (!httpConfig.enabled) {
        console.log("[HTTP] Not starting: disabled in config");
        return;
    }

    // restart if already running (e.g. port changed)
    if (httpServer) {
        try {
            httpServer.close();
        } catch (e) {
            console.warn("[HTTP] error while closing previous server:", e);
        }
        httpServer = null;
    }

    const appExpress = express();
    const distPath = path.join(__dirname, "../dist");

    appExpress.use(express.static(distPath));

    appExpress.get("/timer", (_req, res) => {
        res.sendFile(path.join(distPath, "timer.html"));
    });

    appExpress.get("/", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
    });

    httpServer = http.createServer(appExpress);

    httpServer.listen(httpConfig.port, () => {
        console.log(`[HTTP] Serving dist on http://0.0.0.0:${httpConfig.port}`);
        console.log(
            `[HTTP] Timer page: http://<your-ip>:${httpConfig.port}/timer`
        );
    });

    httpServer.on("error", (err) => {
        console.error("[HTTP] server error:", err);
        sendToAllWindows("http:error", {
            code: err?.code || "UNKNOWN",
            message: err?.message || String(err),
        });
    });
}

function stopHttpServer() {
    if (!httpServer) return;
    try {
        httpServer.close(() => {
            console.log("[HTTP] server stopped");
        });
    } catch (e) {
        console.warn("[HTTP] error while stopping server:", e);
    }
    httpServer = null;
}

// Format time as (HH:)MM:SS for outgoing OSC text
function formatTimeText(ms) {
    const totalSec = Math.floor(ms / 1000);
    const hours = Math.floor(totalSec / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return hours > 0
        ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
        : `${pad(minutes)}:${pad(seconds)}`;
}

// ---------------------------
// Broadcast state to renderer + WS + OSC-out
// ---------------------------
function broadcastState() {
    if (!timerEngine) return;

    const state = timerEngine.getState();

    // 1) Electron renderer windows
    sendToAllWindows("timer:tick", state);

    // 2) External WS clients (timer-page / browser)
    if (wsServer) {
        wsServer.broadcast({
            type: "tick",
            state,
            config: displayConfig,
        });
    }

    // 3) OSC broadcast outwards (optional)
    if (oscServer && typeof oscServer.sendState === "function") {
        oscServer.sendState(state);
    }

    // 4) OSC custom text output (optional)
    if (
        oscServer &&
        oscConfig.outEnabled === true &&
        typeof oscServer.sendText === "function"
    ) {
        const text = formatTimeText(state.valueMs);
        oscServer.sendText(oscConfig.outAddress || "/timer/text", text);
    }
}

// ---------------------------
// Send initial WS state to new client
// ---------------------------
function sendInitialWSStateToClient(socket) {
    if (!timerEngine) return;
    const state = timerEngine.getState();
    const payload = {
        type: "tick",
        state,
        config: displayConfig,
    };
    try {
        socket.send(JSON.stringify(payload));
    } catch (e) {
        console.warn("[WS] Failed to send initial state:", e);
    }
}

// ---------------------------
// Ticking loop
// ---------------------------
function startTicking() {
    if (tickInterval) return;

    tickInterval = setInterval(() => {
        if (!timerEngine) return;

        // External mode doesn't tick internally
        if (timerEngine.mode === "external") {
            return;
        }

        // Выполняем один шаг таймера, если есть такой метод
        if (typeof timerEngine.tick === "function") {
            timerEngine.tick();
        }

        // Auto-stop countdown at 0 (pause at 0)
        if (
            timerEngine.mode === "countdown" &&
            typeof timerEngine.getCurrentValueMs === "function" &&
            timerEngine.getCurrentValueMs() <= 0
        ) {
            if (typeof timerEngine.stop === "function") {
                timerEngine.stop();
            }
        }

        // Рассылаем текущее состояние после тика/проверок
        broadcastState();
    }, TICK_MS);
}

function stopTicking() {
    if (!tickInterval) return;
    clearInterval(tickInterval);
    tickInterval = null;
}

// ---------------------------
// IPC wiring
// ---------------------------
function initIPC() {
    // --- Timer commands ---
    ipcMain.on("timer:startCountup", () => {
        if (!timerEngine) return;

        if (typeof timerEngine.startCountup === "function") {
            timerEngine.startCountup();
        } else if (typeof timerEngine.start === "function") {
            // fallback для старых версий TimerEngine
            timerEngine.start("countup");
        }

        startTicking();
        broadcastState();
    });

    ipcMain.on("timer:startCountdown", (_event, durationMs) => {
        if (!timerEngine) return;

        // If UI still sends durationMs on start:
        // use it only when switching INTO countdown
        if (timerEngine.mode !== "countdown") {
            const dur = Number(durationMs);
            timerEngine.setPreset(
                "countdown",
                Number.isFinite(dur) ? dur : timerEngine.presetMs
            );
        }

        if (typeof timerEngine.startCountdown === "function") {
            timerEngine.startCountdown(timerEngine.presetMs || 0);
        } else if (typeof timerEngine.start === "function") {
            // fallback: generic start with mode
            timerEngine.start("countdown");
        }

        startTicking();
        broadcastState();
    });

    ipcMain.on("timer:stop", () => {
        if (!timerEngine) return;

        if (typeof timerEngine.stop === "function") {
            timerEngine.stop(); // pause
        }

        broadcastState();
        stopTicking();
    });

    ipcMain.on("timer:reset", () => {
        if (!timerEngine) return;

        if (typeof timerEngine.reset === "function") {
            timerEngine.reset();
        }

        broadcastState();
    });

    ipcMain.on("timer:setExternalValue", (_event, ms) => {
        if (!timerEngine) return;

        // Старый надёжный путь: TimerEngine ожидает значение в миллисекундах
        if (typeof timerEngine.setExternalValue === "function") {
            timerEngine.setExternalValue(Number(ms) || 0);
        }

        broadcastState();
    });

    ipcMain.on("timer:setPreset", (_event, payload) => {
        if (!timerEngine || !payload) return;

        const { mode, durationMs } = payload;
        if (!mode) return;

        if (typeof timerEngine.setPreset === "function") {
            // Передаём durationMs как есть (может быть числом, null или undefined),
            // чтобы TimerEngine сам решал, менять ли preset или только режим.
            timerEngine.setPreset(mode, durationMs);
        } else if (typeof timerEngine.setMode === "function") {
            timerEngine.setMode(mode, durationMs);
        }

        broadcastState();
    });

    ipcMain.on("timer:setCountdownDuration", (_event, durationMs) => {
        if (!timerEngine) return;

        if (typeof timerEngine.setCountdownDuration === "function") {
            // Передаём durationMs как есть (TimerEngine сам разберётся, в каких единицах)
            timerEngine.setCountdownDuration(durationMs);
        }

        broadcastState();
    });

    // --- Display config ---
    ipcMain.on("display:setConfig", (_event, partialConfig) => {
        if (!partialConfig || typeof partialConfig !== "object") return;

        displayConfig = { ...displayConfig, ...partialConfig };

        sendDisplayConfig();
        broadcastState();
    });

    // --- OSC config from UI ---
    ipcMain.on("osc:setConfig", (_e, partial) => {
        if (!partial || typeof partial !== "object") return;

        oscConfig = { ...oscConfig, ...partial };
        startOSCServer();

        sendToAllWindows("osc:config", oscConfig);
    });

    // --- OSC monitor clear ---
    ipcMain.on("osc:clearLog", () => {
        oscLog = [];
        sendToAllWindows("osc:log", oscLog);
    });

    // --- HTTP server config from UI ---
    ipcMain.on("http:setConfig", (_event, payload) => {
        if (!payload || typeof payload !== "object") return;

        const { enabled, port } = payload;

        if (typeof enabled === "boolean") {
            httpConfig.enabled = enabled;
        }

        if (isValidPort(port)) {
            httpConfig.port = port;
        }

        // Apply changes in production (in dev Vite serves timer-page)
        if (!isDev) {
            if (httpConfig.enabled) {
                startHttpServer();
            } else {
                stopHttpServer();
            }
        }

        sendToAllWindows("http:config", httpConfig);
    });
}

// ---------------------------
// OSC wiring
// ---------------------------
function handleOSC(msg, info) {
    if (!timerEngine || !msg) return;

    // ----- OSC monitor log -----
    const senderIp = info?.address || "unknown";
    const senderPort = info?.port || null;

    const args = Array.isArray(msg.args)
        ? msg.args.map((a) => a?.value)
        : [];

    const entry = {
        ts: Date.now(),
        from: `${senderIp}${senderPort ? ":" + senderPort : ""}`,
        address: msg.address,
        args,
    };

    // Maintain a capped log and notify renderers
    oscLog.unshift(entry);
    if (oscLog.length > OSC_LOG_LIMIT) oscLog.length = OSC_LOG_LIMIT;
    sendToAllWindows("osc:log", oscLog);

    // ----- командная логика -----
    const addr = msg.address;
    const rawArg = msg.args && msg.args[0] ? msg.args[0].value : undefined;
    const numArg = rawArg != null ? Number(rawArg) : NaN;

    const toNumber = (v) => {
        if (typeof v === "number") return v;
        const n = Number(v);
        return Number.isFinite(n) ? n : 0;
    };

    switch (addr) {
        // --- базовые команды таймера ---
        case "/timer/start": {
            if (timerEngine.mode === "countdown") {
                if (typeof timerEngine.startCountdown === "function") {
                    timerEngine.startCountdown(timerEngine.presetMs || 0);
                } else if (typeof timerEngine.start === "function") {
                    timerEngine.start("countdown");
                }
                startTicking();
            } else if (timerEngine.mode === "countup") {
                if (typeof timerEngine.startCountup === "function") {
                    timerEngine.startCountup();
                } else if (typeof timerEngine.start === "function") {
                    timerEngine.start("countup");
                }
                startTicking();
            }
            // external start игнорируем
            broadcastState();
            break;
        }

        case "/timer/stop": {
            if (typeof timerEngine.stop === "function") {
                timerEngine.stop();
            }
            broadcastState();
            stopTicking();
            break;
        }

        case "/timer/reset": {
            if (typeof timerEngine.reset === "function") {
                timerEngine.reset();
            }
            broadcastState();
            break;
        }

        // --- режимы ---
        case "/timer/mode/countup": {
            if (typeof timerEngine.setPreset === "function") {
                timerEngine.setPreset("countup", null);
            }
            broadcastState();
            break;
        }

        case "/timer/mode/countdown": {
            if (typeof timerEngine.setPreset === "function") {
                timerEngine.setPreset(
                    "countdown",
                    typeof timerEngine.presetMs === "number"
                        ? timerEngine.presetMs
                        : 0
                );
            }
            broadcastState();
            break;
        }

        case "/timer/mode/external": {
            if (typeof timerEngine.setPreset === "function") {
                timerEngine.setPreset("external", null);
            }
            broadcastState();
            break;
        }

        // --- установка длительности обратного отсчёта (в секундах) ---
        case "/timer/setCountdown": {
            const sec = Number.isFinite(numArg) ? numArg : 0;
            if (typeof timerEngine.setPreset === "function") {
                timerEngine.setPreset("countdown", sec * 1000);
            }
            broadcastState();
            break;
        }

        // --- external-значение (в секундах) ---
        case "/timer/setExternal": {
            const sec = Number.isFinite(numArg) ? numArg : 0;
            if (typeof timerEngine.setExternalValue === "function") {
                timerEngine.setExternalValue(sec * 1000);
            }
            broadcastState();
            break;
        }

        // --- Display config via OSC (новые команды) ---
        case "/display/accentColor": {
            const color =
                rawArg != null ? String(rawArg) : displayConfig.accentColor;
            displayConfig = { ...displayConfig, accentColor: color };
            sendDisplayConfig();
            break;
        }

        case "/display/digitsColor": {
            const color =
                rawArg != null ? String(rawArg) : displayConfig.digitColor;
            displayConfig = { ...displayConfig, digitColor: color };
            sendDisplayConfig();
            break;
        }

        case "/display/transparent": {
            const v =
                typeof rawArg === "boolean"
                    ? rawArg
                    : toNumber(rawArg) !== 0;
            displayConfig = { ...displayConfig, pageTransparent: v };
            sendDisplayConfig();
            break;
        }

        case "/display/label": {
            const text =
                rawArg != null ? String(rawArg) : displayConfig.label;
            displayConfig = { ...displayConfig, label: text };
            sendDisplayConfig();
            break;
        }

        // --- HTTP enabled via OSC (новая команда) ---
        case "/http/enabled": {
            const v =
                typeof rawArg === "boolean"
                    ? rawArg
                    : toNumber(rawArg) !== 0;

            httpConfig.enabled = v;

            if (!isDev) {
                if (httpConfig.enabled) {
                    startHttpServer();
                } else {
                    stopHttpServer();
                }
            }

            sendToAllWindows("http:config", httpConfig);
            break;
        }

        default:
            // другие адреса сейчас не обрабатываем
            break;
    }
}

function startOSCServer() {
    if (oscServer?.udpPort) {
        try {
            oscServer.udpPort.close();
        } catch (_) {}
    }

    oscServer = createOSCServer({
        ...oscConfig,
        onMessage: (msg, info) => handleOSC(msg, info),
        logIncoming: false,
        logReady: true,
    });
}

function initOSC() {
    startOSCServer();
}

// ---------------------------
// App lifecycle
// ---------------------------
function startApp() {
    timerEngine = new TimerEngine();
    wsServer = createTimerWSServer(12345);

    // Attach initial WS state sending to new clients
    if (wsServer?.wss) {
        wsServer.wss.on("connection", (socket) => {
            sendInitialWSStateToClient(socket);
        });
    }

    initIPC();
    initOSC();

    if (!isDev && httpConfig.enabled) {
        startHttpServer();
    }

    createWindow();

    startTicking();
    broadcastState();

    // push initial osc config/log to any already-open windows
    BrowserWindow.getAllWindows().forEach((win) => sendInitialToWindow(win));
}

function shutdown() {
    try { stopTicking(); } catch (_) {}
    try { stopHttpServer(); } catch (_) {}
    try {
        if (wsServer?.wss) {
            wsServer.wss.close();
        }
    } catch (e) {
        console.warn("[WS] error while closing server:", e);
    }
    try {
        if (oscServer?.udpPort) {
            oscServer.udpPort.close();
        }
    } catch (e) {
        console.warn("[OSC] error while closing udpPort:", e);
    }
}

app.whenReady().then(() => {
    startApp();

    app.on("activate", () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on("window-all-closed", () => {
    shutdown();
    if (process.platform !== "darwin") app.quit();
});

app.on("before-quit", () => {
    shutdown();
});
