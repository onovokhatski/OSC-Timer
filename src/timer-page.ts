// // src/timer-page.ts
//
// function formatTime(ms: number): string {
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
// const valueEl = document.getElementById('timer-value');
// const statusEl = document.getElementById('timer-status');
//
// if (!valueEl || !statusEl) {
//     throw new Error('Timer elements not found in DOM');
// }
//
// // подключаемся к WebSocket-серверу Electron
// // const ws = new WebSocket('ws://localhost:12345');
//
// // Получаем hostname из URL страницы
// const { hostname } = new URL(window.location.href);
// // Собираем WebSocket URL. Порт 12345 — тот, где висит wsServer в Electron
// const wsUrl = `ws://${hostname}:12345`;
//
// console.log('Connecting to WebSocket:', wsUrl);
//
// const ws = new WebSocket(wsUrl);
//
//
//
// ws.addEventListener('open', () => {
//     statusEl.textContent = 'Connected';
// });
//
// ws.addEventListener('close', () => {
//     statusEl.textContent = 'Disconnected';
// });
//
// ws.addEventListener('error', () => {
//     statusEl.textContent = 'Error';
// });
//
// ws.addEventListener('message', (event) => {
//     try {
//         const data = JSON.parse(event.data as string) as {
//             mode: 'countup' | 'countdown' | 'external';
//             running: boolean;
//             valueMs: number;
//             durationMs: number | null;
//         };
//
//         valueEl.textContent = formatTime(data.valueMs);
//         statusEl.textContent = `${data.mode} · ${data.running ? 'RUNNING' : 'STOPPED'}`;
//     } catch (e) {
//         console.error('Invalid message from WebSocket:', e);
//     }
// });


// src/timer-page.ts

type TimerMode = 'countup' | 'countdown' | 'external';

interface TimerState {
    mode: TimerMode;
    running: boolean;
    valueMs: number;
    durationMs: number | null;
}

interface DisplayConfig {
    designId: string;
    theme: 'dark' | 'light';
    accentColor: string;
    size: 'sm' | 'md' | 'lg' | 'xl';
    label: string;
    showStatus: boolean;
}

interface DesignAPI {
    root: HTMLElement;
}

interface TimerDesign {
    id: string;
    init: (api: DesignAPI) => void;
    applyConfig: (config: DisplayConfig) => void;
    updateState: (state: TimerState) => void;
}

// ---------- Утилиты ----------

function formatTime(ms: number): string {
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

// ---------- Дизайн 1: classic ----------

const classicDesign: TimerDesign = (() => {
    let container: HTMLDivElement;
    let labelEl: HTMLDivElement;
    let timeEl: HTMLDivElement;
    let statusEl: HTMLDivElement;
    let dotEl: HTMLSpanElement;
    let barOuter: HTMLDivElement;
    let barInner: HTMLDivElement;

    const design: TimerDesign = {
        id: 'classic',
        init(api: DesignAPI) {
            api.root.innerHTML = '';

            container = document.createElement('div');
            container.style.minWidth = 'min(90vw, 640px)';
            container.style.maxWidth = '960px';
            container.style.padding = '1.5rem 2.5rem';
            container.style.borderRadius = '1.5rem';
            container.style.background = 'rgba(15,23,42,0.9)';
            container.style.border = '1px solid rgba(148,163,184,0.4)';
            container.style.boxShadow = '0 24px 60px rgba(15,23,42,0.95)';
            container.style.backdropFilter = 'blur(12px)';
            container.style.textAlign = 'center';

            labelEl = document.createElement('div');
            labelEl.style.fontSize = '0.9rem';
            labelEl.style.textTransform = 'uppercase';
            labelEl.style.letterSpacing = '0.18em';
            labelEl.style.marginBottom = '0.25rem';

            timeEl = document.createElement('div');
            timeEl.style.fontVariantNumeric = 'tabular-nums';
            timeEl.style.fontWeight = '600';
            timeEl.style.letterSpacing = '0.06em';
            timeEl.style.margin = '0.5rem 0 0.75rem 0';
            timeEl.style.fontSize = '5rem';
            timeEl.textContent = '00:00';

            // прогресс-бар для countdown (графический элемент)
            barOuter = document.createElement('div');
            barOuter.style.position = 'relative';
            barOuter.style.height = '6px';
            barOuter.style.borderRadius = '999px';
            barOuter.style.overflow = 'hidden';
            barOuter.style.background = 'rgba(15,23,42,1)';
            barOuter.style.margin = '0 auto';
            barOuter.style.maxWidth = '420px';

            barInner = document.createElement('div');
            barInner.style.height = '100%';
            barInner.style.width = '0%';
            barInner.style.borderRadius = 'inherit';
            barInner.style.transition = 'width 120ms linear';

            barOuter.appendChild(barInner);

            statusEl = document.createElement('div');
            statusEl.style.marginTop = '0.75rem';
            statusEl.style.fontSize = '0.9rem';
            statusEl.style.letterSpacing = '0.08em';
            statusEl.style.textTransform = 'uppercase';
            statusEl.style.display = 'flex';
            statusEl.style.alignItems = 'center';
            statusEl.style.justifyContent = 'center';
            statusEl.style.gap = '0.4rem';

            dotEl = document.createElement('span');
            dotEl.style.width = '0.5rem';
            dotEl.style.height = '0.5rem';
            dotEl.style.borderRadius = '999px';
            dotEl.style.display = 'inline-block';
            dotEl.style.opacity = '0.4';
            dotEl.style.transition = 'opacity 120ms ease-out, transform 120ms ease-out';
            dotEl.style.transformOrigin = 'center';

            const textSpan = document.createElement('span');

            statusEl.appendChild(dotEl);
            statusEl.appendChild(textSpan);

            container.appendChild(labelEl);
            container.appendChild(timeEl);
            container.appendChild(barOuter);
            container.appendChild(statusEl);

            api.root.appendChild(container);
        },

        applyConfig(config: DisplayConfig) {
            // тема + цвета
            const root = document.documentElement;
            if (config.theme === 'light') {
                root.style.setProperty('--bg-color', '#f9fafb');
                root.style.setProperty('--fg-color', '#020617');
            } else {
                root.style.setProperty('--bg-color', '#050810');
                root.style.setProperty('--fg-color', '#f9fafb');
            }

            const accent = config.accentColor || '#00e0ff';
            container.style.borderColor = accent + '55';
            barInner.style.background = accent;
            labelEl.style.color = accent;

            // размер
            switch (config.size) {
                case 'sm':
                    timeEl.style.fontSize = '3rem';
                    break;
                case 'md':
                    timeEl.style.fontSize = '4rem';
                    break;
                case 'lg':
                    timeEl.style.fontSize = '5rem';
                    break;
                case 'xl':
                    timeEl.style.fontSize = '6.5rem';
                    break;
            }

            // label
            labelEl.textContent = config.label || 'SHOW TIMER';

            // status visibility
            statusEl.style.display = config.showStatus ? 'flex' : 'none';
        },

        updateState(state: TimerState) {
            if (!timeEl || !statusEl) return;

            timeEl.textContent = formatTime(state.valueMs);

            const [dotText] = Array.from(statusEl.querySelectorAll('span')).slice(-1);
            const modeLabel =
                state.mode === 'countup'
                    ? 'COUNT UP'
                    : state.mode === 'countdown'
                        ? 'COUNTDOWN'
                        : 'EXTERNAL';
            const runningLabel = state.running ? 'RUNNING' : 'STOPPED';
            if (dotText) {
                dotText.textContent = `${modeLabel} · ${runningLabel}`;
            }

            // анимация точки
            if (state.running) {
                dotEl.style.opacity = '1';
                dotEl.style.transform = 'scale(1.3)';
            } else {
                dotEl.style.opacity = '0.4';
                dotEl.style.transform = 'scale(1)';
            }

            // прогресс-бар: только для countdown
            if (state.mode === 'countdown' && state.durationMs && state.durationMs > 0) {
                const ratio = state.valueMs / state.durationMs;
                const clamped = Math.max(0, Math.min(1, ratio));
                barInner.style.width = `${clamped * 100}%`;

                // цвет бар/времени по остаточному времени
                if (clamped <= 0.1) {
                    barInner.style.background = '#f97373';
                    timeEl.style.color = '#fecaca';
                } else if (clamped <= 0.25) {
                    barInner.style.background = '#facc15';
                    timeEl.style.color = '#fef3c7';
                } else {
                    barInner.style.background = (document.documentElement.style.getPropertyValue(
                        '--accent-color',
                    ) || '#22d3ee') as string;
                    timeEl.style.color = 'var(--fg-color)';
                }
            } else {
                barInner.style.width = '0%';
                timeEl.style.color = 'var(--fg-color)';
            }
        },
    };

    return design;
})();

// ---------- Дизайн 2: minimal (только цифры) ----------

const minimalDesign: TimerDesign = (() => {
    let timeEl: HTMLDivElement;

    const design: TimerDesign = {
        id: 'minimal',
        init(api: DesignAPI) {
            api.root.innerHTML = '';

            timeEl = document.createElement('div');
            timeEl.style.fontVariantNumeric = 'tabular-nums';
            timeEl.style.fontWeight = '700';
            timeEl.style.letterSpacing = '0.08em';
            timeEl.style.fontSize = '7rem';
            timeEl.style.textAlign = 'center';
            timeEl.style.color = '#f9fafb';
            timeEl.textContent = '00:00';

            api.root.appendChild(timeEl);
        },

        applyConfig(config: DisplayConfig) {
            const root = document.documentElement;
            if (config.theme === 'light') {
                root.style.setProperty('--bg-color', '#f9fafb');
                root.style.setProperty('--fg-color', '#020617');
                (document.body as HTMLBodyElement).style.backgroundColor = '#f9fafb';
            } else {
                root.style.setProperty('--bg-color', '#000000');
                root.style.setProperty('--fg-color', '#f9fafb');
                (document.body as HTMLBodyElement).style.backgroundColor = '#000000';
            }

            timeEl.style.color = config.accentColor || '#f9fafb';

            switch (config.size) {
                case 'sm':
                    timeEl.style.fontSize = '3.5rem';
                    break;
                case 'md':
                    timeEl.style.fontSize = '5rem';
                    break;
                case 'lg':
                    timeEl.style.fontSize = '7rem';
                    break;
                case 'xl':
                    timeEl.style.fontSize = '9rem';
                    break;
            }
        },

        updateState(state: TimerState) {
            if (!timeEl) return;
            timeEl.textContent = formatTime(state.valueMs);
        },
    };

    return design;
})();

// ---------- Реестр дизайнов и WebSocket ----------

const designs: Record<string, TimerDesign> = {
    classic: classicDesign,
    minimal: minimalDesign,
};

const rootEl = document.getElementById('timer-root') as HTMLElement;
if (!rootEl) {
    throw new Error('#timer-root not found');
}

let activeDesign: TimerDesign | null = null;
let activeDesignId: string | null = null;

function ensureDesign(designId: string, config: DisplayConfig) {
    const id = designs[designId] ? designId : 'classic';
    if (activeDesignId === id && activeDesign) return;

    const design = designs[id];
    activeDesign = design;
    activeDesignId = design.id;
    design.init({ root: rootEl });
    design.applyConfig(config);
}

// WebSocket к машине с Electron
const { hostname } = new URL(window.location.href);
const wsUrl = `ws://${hostname}:12345`;
console.log('Connecting to WebSocket:', wsUrl);

const ws = new WebSocket(wsUrl);

ws.addEventListener('open', () => {
    // можно что-то показать, но у нас всё равно будет тик с конфигом
});

ws.addEventListener('message', (event) => {
    try {
        const payload = JSON.parse(event.data as string) as {
            type: 'tick';
            state: TimerState;
            config: DisplayConfig;
        };

        const { state, config } = payload;
        ensureDesign(config.designId, config);

        if (activeDesign) {
            activeDesign.applyConfig(config);
            activeDesign.updateState(state);
        }
    } catch (e) {
        console.error('Invalid message from WebSocket:', e);
    }
});
