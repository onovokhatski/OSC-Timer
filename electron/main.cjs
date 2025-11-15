// electron/main.cjs
process.env.ELECTRON_DISABLE_SECURITY_WARNINGS = 'true';

const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const TimerEngine = require(path.join(__dirname, 'timer', 'timerEngine.cjs'));
const { createTimerWSServer } = require(path.join(__dirname, 'wsServer.cjs'));

const isDev = process.env.NODE_ENV === 'development';

let timerEngine = null;
let tickInterval = null;
let wsServer = null;

// Конфиг внешнего вида таймера
let displayConfig = {
    designId: 'classic',      // 'classic' | 'minimal' | 'stage' | ...
    theme: 'dark',            // 'dark' | 'light'
    accentColor: '#00e0ff',   // '#RRGGBB'
    size: 'lg',               // 'sm' | 'md' | 'lg' | 'xl'
    label: 'SHOW TIMER',      // текст над таймером
    showStatus: true,         // показывать строку статуса
    pageTransparent: false,
    digitColor: '#e5f9ff',    // цвет цифр таймера по умолчанию
};

function createWindow() {
    const win = new BrowserWindow({
        width: 800,
        height: 600,
        webPreferences: {
            preload: path.join(__dirname, 'preload.cjs'),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });

    if (isDev) {
        win.loadURL('http://localhost:5173');
        win.webContents.openDevTools();
    } else {
        win.loadFile(path.join(__dirname, '../dist/index.html'));
    }
}

// function startTimerLoop() {
//     // создаём движок таймера
//     timerEngine = new TimerEngine();
//
//     // по умолчанию — стоим на 00:00, запуск из UI
//     // timerEngine.startCountup();
//
//     // IPC: команды из UI
//     ipcMain.on('timer:startCountup', () => {
//         if (!timerEngine) return;
//         timerEngine.startCountup();
//     });
//
//     ipcMain.on('timer:startCountdown', (_event, durationMs) => {
//         if (!timerEngine) return;
//         timerEngine.startCountdown(Number(durationMs) || 0);
//     });
//
//     ipcMain.on('timer:stop', () => {
//         if (!timerEngine) return;
//         timerEngine.stop();
//     });
//
//     ipcMain.on('timer:reset', () => {
//         if (!timerEngine) return;
//         timerEngine.reset();
//     });
//
//     ipcMain.on('timer:setExternalValue', (_event, ms) => {
//         if (!timerEngine) return;
//         timerEngine.setExternalValue(Number(ms) || 0);
//     });
//
//     // интервал тиков
//     if (tickInterval) {
//         clearInterval(tickInterval);
//     }
//
//     tickInterval = setInterval(() => {
//         if (!timerEngine) return;
//         const state = timerEngine.getState();
//
//         BrowserWindow.getAllWindows().forEach((win) => {
//             win.webContents.send('timer:tick', state);
//         });
//     }, 100);
// }

function startTimerLoop() {
    timerEngine = new TimerEngine();

    // поднимаем WebSocket-сервер на порту 12345
    wsServer = createTimerWSServer(12345);

    // IPC: команды из UI
    ipcMain.on('timer:startCountup', () => {
        if (!timerEngine) return;
        timerEngine.startCountup();
    });

    ipcMain.on('timer:startCountdown', (_event, durationMs) => {
        if (!timerEngine) return;
        timerEngine.startCountdown(Number(durationMs) || 0);
    });

    ipcMain.on('timer:stop', () => {
        if (!timerEngine) return;
        timerEngine.stop();
    });

    ipcMain.on('timer:reset', () => {
        if (!timerEngine) return;
        timerEngine.reset();
    });

    ipcMain.on('timer:setExternalValue', (_event, ms) => {
        if (!timerEngine) return;
        timerEngine.setExternalValue(Number(ms) || 0);
    });


    ipcMain.on('display:setConfig', (_event, partialConfig) => {
        if (!partialConfig || typeof partialConfig !== 'object') return;

        displayConfig = {
            ...displayConfig,
            ...partialConfig,
        };

        // по желанию уведомляем UI в Electron
        BrowserWindow.getAllWindows().forEach((win) => {
            win.webContents.send('display:config', displayConfig);
        });
    });

    ipcMain.on('timer:setPreset', (_event, payload) => {
        if (!payload) return;
        const { mode, durationMs } = payload;
        if (!mode) return;
        if (typeof timerEngine.setPreset === 'function') {
            timerEngine.setPreset(mode, durationMs);
        }
    });


    if (tickInterval) {
        clearInterval(tickInterval);
    }

    tickInterval = setInterval(() => {
        if (!timerEngine) return;
        const state = timerEngine.getState();

        // отправляем в renderer
        BrowserWindow.getAllWindows().forEach((win) => {
            win.webContents.send('timer:tick', state);
        });

        // отправляем внешним веб-клиентам
        if (wsServer) {
            wsServer.broadcast({
                type: 'tick',
                state: {
                    mode: state.mode,
                    running: state.running,
                    valueMs: state.valueMs,
                    durationMs: state.durationMs,
                },
                config: displayConfig,
            });
        }
    }, 100);
}

app.whenReady().then(() => {
    startTimerLoop();
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
    if (tickInterval) clearInterval(tickInterval);
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
