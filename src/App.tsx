// // src/App.tsx
// import { useEffect, useState } from 'react';
//
// function formatTime(ms: number) {
//     const totalSeconds = Math.floor(ms / 1000);
//     const hours = Math.floor(totalSeconds / 3600);
//     const minutes = Math.floor((totalSeconds % 3600) / 60);
//     const seconds = totalSeconds % 60;
//
//     const pad = (n: number) => n.toString().padStart(2, '0');
//
//     if (hours > 0) {
//         return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
//     }
//     return `${pad(minutes)}:${pad(seconds)}`;
// }
//
//
// function App() {
//     const [valueMs, setValueMs] = useState(0);
//     const [mode, setMode] = useState<'countup' | 'countdown' | 'external'>('countup');
//     const [running, setRunning] = useState(false);
//
//     useEffect(() => {
//         if (!window.oscTimerAPI) {
//             console.warn('oscTimerAPI is not available on window');
//             return;
//         }
//
//         window.oscTimerAPI.onTick((state) => {
//             setValueMs(state.valueMs);
//             setMode(state.mode);
//             setRunning(state.running);
//         });
//     }, []);
//
//     const timeString = formatTime(valueMs);
//
//     const handleStartCountup = () => {
//         if (!window.oscTimerAPI) return;
//         window.oscTimerAPI.startCountup();
//     };
//
//     const handleStartCountdown = () => {
//         if (!window.oscTimerAPI) return;
//         // 5 минут для примера
//         window.oscTimerAPI.startCountdown(5 * 60 * 1000);
//     };
//
//     const handleStop = () => {
//         if (!window.oscTimerAPI) return;
//         window.oscTimerAPI.stop();
//     };
//
//     const handleReset = () => {
//         if (!window.oscTimerAPI) return;
//         window.oscTimerAPI.reset();
//     };
//
//
//     return (
//         <div
//             style={{
//                 minHeight: '100vh',
//                 display: 'flex',
//                 alignItems: 'center',
//                 justifyContent: 'center',
//                 fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
//                 // background: '#070b12',
//                 color: '#f5f5f5',
//             }}
//         >
//             <div style={{ textAlign: 'center' }}>
//                 <h1 style={{ marginBottom: '0.5rem' }}>OSC Timer</h1>
//                 <div style={{ fontSize: '0.9rem', opacity: 0.7, marginBottom: '0.5rem' }}>
//                     Mode: {mode} · {running ? 'RUNNING' : 'STOPPED'}
//                 </div>
//
//                 <div
//                     style={{
//                         fontSize: '4rem',
//                         fontVariantNumeric: 'tabular-nums',
//                         margin: '1rem 0',
//                         letterSpacing: '0.05em',
//                     }}
//                 >
//                     {timeString}
//                 </div>
//
//                 <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
//                     <button onClick={handleStartCountup}>Count Up</button>
//                     <button onClick={handleStartCountdown}>Countdown 5:00</button>
//                     <button onClick={handleStop}>Stop</button>
//                     <button onClick={handleReset}>Reset</button>
//                 </div>
//                 <div>
//                     <button onClick={() => window.oscTimerAPI.setDisplayConfig({ designId: 'classic' })}>
//                         Classic
//                     </button>
//
//                     <button onClick={() => window.oscTimerAPI.setDisplayConfig({ designId: 'minimal' })}>
//                         Minimal
//                     </button>
//
//                     <button
//                         onClick={() =>
//                             window.oscTimerAPI.setDisplayConfig({
//                                 designId: 'classic',
//                                 theme: 'light',
//                                 accentColor: '#ef4444',
//                                 size: 'xl',
//                                 label: 'STAGE TIMER',
//                                 showStatus: true,
//                             })
//                         }
//                     >
//                         Stage Light Red
//                     </button>
//                 </div>
//             </div>
//         </div>
//     );
// }
//
// export default App;


// src/App.tsx
import { useEffect, useState } from 'react';

type TimerMode = 'countup' | 'countdown' | 'external';
type DisplayDesignId = 'classic' | 'minimal' | string;
type DisplayTheme = 'dark' | 'light';
type DisplaySize = 'sm' | 'md' | 'lg' | 'xl';

interface TimerState {
    mode: TimerMode;
    running: boolean;
    valueMs: number;
    durationMs: number | null;
}

interface DisplayConfigLocal {
    designId: DisplayDesignId;
    theme: DisplayTheme;
    accentColor: string;
    size: DisplaySize;
    label: string;
    showStatus: boolean;
    pageTransparent: boolean;
    digitColor: string;
}

function formatTime(ms: number) {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const pad = (n: number) => n.toString().padStart(2, '0');

    if (hours > 0) {
        return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    }
    return `${pad(minutes)}:${pad(seconds)}`;
}

function App() {
    // состояние таймера
    const [valueMs, setValueMs] = useState(0);
    const [mode, setMode] = useState<TimerMode>('countup');
    const [running, setRunning] = useState(false);
    const [countdownMinutes, setCountdownMinutes] = useState<number>(5);
    const [countdownSeconds, setCountdownSeconds] = useState<number>(0);

    // локальное состояние настроек отображения
    const [displayConfig, setDisplayConfig] = useState<DisplayConfigLocal>({
        designId: 'classic',
        theme: 'dark',
        accentColor: '#00e0ff',
        size: 'lg',
        label: 'SHOW TIMER',
        showStatus: true,
        pageTransparent: false,
        digitColor: '#e5f9ff',
    });

    useEffect(() => {
        if (!window.oscTimerAPI) {
            console.warn('oscTimerAPI is not available on window');
            return;
        }

        window.oscTimerAPI.onTick((state: TimerState) => {
            setValueMs(state.valueMs);
            setRunning(state.running);
            setMode(state.mode);
        });
    }, []);

    const timeString = formatTime(valueMs);

    // Утилита: отправить изменения в main + обновить локальный state
    const updateDisplayConfig = (partial: Partial<DisplayConfigLocal>) => {
        const next = { ...displayConfig, ...partial };
        setDisplayConfig(next);

        if (window.oscTimerAPI?.setDisplayConfig) {
            window.oscTimerAPI.setDisplayConfig(partial);
        }
    };

    const initialCountdownMs = (countdownMinutes * 60 + countdownSeconds) * 1000;

    const handleSelectCountup = () => {
        window.oscTimerAPI?.setPreset?.({
            mode: 'countup',
            durationMs: null,
        });
    };

    const handleSelectCountdown = () => {
        window.oscTimerAPI?.setPreset?.({
            mode: 'countdown',
            durationMs: initialCountdownMs,
        });
    };

    const handleStart = () => {
        if (mode === 'countup') {
            window.oscTimerAPI?.startCountup();
        } else if (mode === 'countdown') {
            window.oscTimerAPI?.startCountdown(initialCountdownMs);
        }
    };

    const handleStop = () => {
        window.oscTimerAPI?.stop();
    };

    const handleReset = () => {
        window.oscTimerAPI?.reset();
    };

    return (
        <div
            style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'stretch',
                justifyContent: 'center',
                fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
                background: '#020617',
                color: '#e5e7eb',
                padding: '1.5rem',
                boxSizing: 'border-box',
            }}
        >
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 3fr)',
                    gap: '1.5rem',
                    maxWidth: '1200px',
                    width: '100%',
                }}
            >
                {/* Левая колонка: сам таймер + управление временем */}
                <div
                    style={{
                        padding: '1.25rem 1.5rem',
                        borderRadius: '1rem',
                        background: '#0b1220',
                        border: '1px solid #1f2937',
                        boxShadow: '0 16px 40px rgba(15,23,42,0.85)',
                    }}
                >
                    <h1 style={{ margin: 0, marginBottom: '0.5rem', fontSize: '1.25rem' }}>OSC Timer</h1>
                    <div
                        style={{
                            fontSize: '0.9rem',
                            color: '#9ca3af',
                            marginBottom: '1rem',
                        }}
                    >
                        Mode: <strong>{mode}</strong> ·{' '}
                        <span style={{ color: running ? '#4ade80' : '#f97373' }}>
              {running ? 'RUNNING' : 'STOPPED'}
            </span>
                    </div>

                    <div
                        style={{
                            fontSize: '4rem',
                            fontVariantNumeric: 'tabular-nums',
                            margin: '0.5rem 0 1.25rem 0',
                            letterSpacing: '0.06em',
                            textAlign: 'center',
                        }}
                    >
                        {timeString}
                    </div>

                    <div
                        style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '0.5rem',
                            justifyContent: 'center',
                        }}
                    >
                        <button
                            onClick={handleSelectCountup}
                            style={{
                                padding: '0.35rem 0.9rem',
                                borderRadius: '999px',
                                border: mode === 'countup' ? '1px solid #22c55e' : '1px solid #22c55e55',
                                background: mode === 'countup' ? '#22c55e33' : '#22c55e22',
                                color: '#bbf7d0',
                                cursor: 'pointer',
                            }}
                        >
                            Count Up
                        </button>
                        <button
                            onClick={handleSelectCountdown}
                            style={{
                                padding: '0.35rem 0.9rem',
                                borderRadius: '999px',
                                border: mode === 'countdown' ? '1px solid #38bdf8' : '1px solid #38bdf855',
                                background: mode === 'countdown' ? '#38bdf833' : '#38bdf822',
                                color: '#bae6fd',
                                cursor: 'pointer',
                            }}
                        >
                            {`Countdown ${countdownMinutes}:${countdownSeconds.toString().padStart(2, '0')}`}
                        </button>
                        <button
                            onClick={handleStart}
                            style={{
                                padding: '0.35rem 0.9rem',
                                borderRadius: '999px',
                                border: '1px solid #facc1555',
                                background: '#facc1522',
                                color: '#fef3c7',
                                cursor: 'pointer',
                            }}
                        >
                            Start
                        </button>
                        <button
                            onClick={handleStop}
                            style={{
                                padding: '0.35rem 0.9rem',
                                borderRadius: '999px',
                                border: '1px solid #f9737355',
                                background: '#f9737322',
                                color: '#fecaca',
                                cursor: 'pointer',
                            }}
                        >
                            Stop
                        </button>
                        <button
                            onClick={handleReset}
                            style={{
                                padding: '0.35rem 0.9rem',
                                borderRadius: '999px',
                                border: '1px solid #9ca3af55',
                                background: '#111827',
                                color: '#e5e7eb',
                                cursor: 'pointer',
                            }}
                        >
                            Reset
                        </button>
                    </div>
                    <div
                        style={{
                            marginTop: '0.75rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem',
                            fontSize: '0.85rem',
                            color: '#9ca3af',
                        }}
                    >
                        <span>Countdown start:</span>
                        <input
                            type="number"
                            min={0}
                            max={999}
                            value={countdownMinutes}
                            onChange={(e) => {
                                const next = Number.isNaN(parseInt(e.target.value, 10))
                                    ? 0
                                    : Math.max(0, parseInt(e.target.value, 10));
                                setCountdownMinutes(next);
                                if (!running && mode === 'countdown') {
                                    window.oscTimerAPI?.setPreset?.({
                                        mode: 'countdown',
                                        durationMs: (next * 60 + countdownSeconds) * 1000,
                                    });
                                }
                            }}
                            style={{
                                width: '3.2rem',
                                padding: '0.2rem 0.4rem',
                                borderRadius: '0.4rem',
                                border: '1px solid #1f2937',
                                background: '#020617',
                                color: '#e5e7eb',
                                textAlign: 'right',
                            }}
                        />
                        <span>min</span>
                        <input
                            type="number"
                            min={0}
                            max={59}
                            value={countdownSeconds}
                            onChange={(e) => {
                                const next = Number.isNaN(parseInt(e.target.value, 10))
                                    ? 0
                                    : Math.min(59, Math.max(0, parseInt(e.target.value, 10)));
                                setCountdownSeconds(next);
                                if (!running && mode === 'countdown') {
                                    window.oscTimerAPI?.setPreset?.({
                                        mode: 'countdown',
                                        durationMs: (countdownMinutes * 60 + next) * 1000,
                                    });
                                }
                            }}
                            style={{
                                width: '3.2rem',
                                padding: '0.2rem 0.4rem',
                                borderRadius: '0.4rem',
                                border: '1px solid #1f2937',
                                background: '#020617',
                                color: '#e5e7eb',
                                textAlign: 'right',
                            }}
                        />
                        <span>sec</span>
                    </div>
                </div>

                {/* Правая колонка: настройки внешнего таймера */}
                <div
                    style={{
                        padding: '1.25rem 1.5rem',
                        borderRadius: '1rem',
                        background: '#020617',
                        border: '1px solid #1f2937',
                    }}
                >
                    <h2 style={{ margin: 0, marginBottom: '0.75rem', fontSize: '1.1rem' }}>
                        External Display Settings
                    </h2>

                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
                            gap: '0.75rem 1rem',
                            fontSize: '0.9rem',
                        }}
                    >
                        {/* Design */}
                        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                            <span style={{ color: '#9ca3af' }}>Design</span>
                            <select
                                value={displayConfig.designId}
                                onChange={(e) =>
                                    updateDisplayConfig({
                                        designId: e.target.value as DisplayDesignId,
                                    })
                                }
                                style={{
                                    padding: '0.3rem 0.5rem',
                                    borderRadius: '0.5rem',
                                    border: '1px solid #1f2937',
                                    background: '#020617',
                                    color: '#e5e7eb',
                                }}
                            >
                                <option value="classic">classic</option>
                                <option value="minimal">minimal</option>
                                <option value="circular">circular</option>
                            </select>
                        </label>

                        {/* Theme */}
                        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                            <span style={{ color: '#9ca3af' }}>Theme</span>
                            <select
                                value={displayConfig.theme}
                                onChange={(e) =>
                                    updateDisplayConfig({
                                        theme: e.target.value as DisplayTheme,
                                    })
                                }
                                style={{
                                    padding: '0.3rem 0.5rem',
                                    borderRadius: '0.5rem',
                                    border: '1px solid #1f2937',
                                    background: '#020617',
                                    color: '#e5e7eb',
                                }}
                            >
                                <option value="dark">dark</option>
                                <option value="light">light</option>
                            </select>
                        </label>

                        {/* Accent color */}
                        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                            <span style={{ color: '#9ca3af' }}>Accent color</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <input
                                    type="color"
                                    value={displayConfig.accentColor}
                                    onChange={(e) =>
                                        updateDisplayConfig({
                                            accentColor: e.target.value,
                                        })
                                    }
                                    style={{
                                        width: '2rem',
                                        height: '2rem',
                                        padding: 0,
                                        borderRadius: '0.5rem',
                                        border: '1px solid #1f2937',
                                        background: '#020617',
                                    }}
                                />
                                <input
                                    type="text"
                                    value={displayConfig.accentColor}
                                    onChange={(e) =>
                                        updateDisplayConfig({
                                            accentColor: e.target.value,
                                        })
                                    }
                                    style={{
                                        flex: 1,
                                        padding: '0.3rem 0.5rem',
                                        borderRadius: '0.5rem',
                                        border: '1px solid #1f2937',
                                        background: '#020617',
                                        color: '#e5e7eb',
                                    }}
                                />
                            </div>
                        </label>

                        {/* Digit color */}
                        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                            <span style={{ color: '#9ca3af' }}>Digit color</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <input
                                    type="color"
                                    value={displayConfig.digitColor}
                                    onChange={(e) =>
                                        updateDisplayConfig({
                                            digitColor: e.target.value,
                                        })
                                    }
                                    style={{
                                        width: '2rem',
                                        height: '2rem',
                                        padding: 0,
                                        borderRadius: '0.5rem',
                                        border: '1px solid #1f2937',
                                        background: '#020617',
                                    }}
                                />
                                <input
                                    type="text"
                                    value={displayConfig.digitColor}
                                    onChange={(e) =>
                                        updateDisplayConfig({
                                            digitColor: e.target.value,
                                        })
                                    }
                                    style={{
                                        flex: 1,
                                        padding: '0.3rem 0.5rem',
                                        borderRadius: '0.5rem',
                                        border: '1px solid #1f2937',
                                        background: '#020617',
                                        color: '#e5e7eb',
                                    }}
                                />
                            </div>
                        </label>

                        {/* Size */}
                        <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                            <span style={{ color: '#9ca3af' }}>Size</span>
                            <select
                                value={displayConfig.size}
                                onChange={(e) =>
                                    updateDisplayConfig({
                                        size: e.target.value as DisplaySize,
                                    })
                                }
                                style={{
                                    padding: '0.3rem 0.5rem',
                                    borderRadius: '0.5rem',
                                    border: '1px solid #1f2937',
                                    background: '#020617',
                                    color: '#e5e7eb',
                                }}
                            >
                                <option value="sm">sm</option>
                                <option value="md">md</option>
                                <option value="lg">lg</option>
                                <option value="xl">xl</option>
                            </select>
                        </label>

                        {/* Label */}
                        <label
                            style={{
                                gridColumn: '1 / -1',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '0.25rem',
                            }}
                        >
                            <span style={{ color: '#9ca3af' }}>Label (header text)</span>
                            <input
                                type="text"
                                value={displayConfig.label}
                                onChange={(e) =>
                                    updateDisplayConfig({
                                        label: e.target.value,
                                    })
                                }
                                placeholder="SHOW TIMER"
                                style={{
                                    padding: '0.3rem 0.5rem',
                                    borderRadius: '0.5rem',
                                    border: '1px solid #1f2937',
                                    background: '#020617',
                                    color: '#e5e7eb',
                                }}
                            />
                        </label>

                        {/* Show status toggle */}
                        <div
                            style={{
                                gridColumn: '1 / -1',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                marginTop: '0.25rem',
                            }}
                        >
                            <span style={{ color: '#9ca3af', fontSize: '0.9rem' }}>Show status line</span>
                            <label
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    cursor: 'pointer',
                                }}
                            >
                                <input
                                    type="checkbox"
                                    checked={displayConfig.showStatus}
                                    onChange={(e) =>
                                        updateDisplayConfig({
                                            showStatus: e.target.checked,
                                        })
                                    }
                                />
                                <span style={{ fontSize: '0.9rem' }}>
                  {displayConfig.showStatus ? 'Visible' : 'Hidden'}
                </span>
                            </label>
                        </div>
                        {/* Page transparency toggle */}
                        <div
                            style={{
                                gridColumn: '1 / -1',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                marginTop: '0.25rem',
                            }}
                        >
                            <span style={{ color: '#9ca3af', fontSize: '0.9rem' }}>Transparent page background</span>
                            <label
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    cursor: 'pointer',
                                }}
                            >
                                <input
                                    type="checkbox"
                                    checked={displayConfig.pageTransparent}
                                    onChange={(e) =>
                                        updateDisplayConfig({
                                            pageTransparent: e.target.checked,
                                        })
                                    }
                                />
                                <span style={{ fontSize: '0.9rem' }}>
                  {displayConfig.pageTransparent ? 'Transparent' : 'Solid'}
                </span>
                            </label>
                        </div>
                    </div>

                    <div
                        style={{
                            marginTop: '1rem',
                            fontSize: '0.8rem',
                            color: '#6b7280',
                        }}
                    >
                        Открой на внешнем устройстве:<br />
                        <code>
                            http://{window.location.hostname}:{window.location.port}/timer.html
                        </code>
                        <br />
                        Этот экран будет использовать выбранный дизайн и стили.
                    </div>
                </div>
            </div>
        </div>
    );
}

export default App;
