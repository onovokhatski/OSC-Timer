// src/designs/classicDesign.ts
import type { TimerDesign, DesignAPI, DisplayConfig, TimerState } from './types';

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

export const classicDesign: TimerDesign = (() => {
    let container: HTMLDivElement;
    let labelEl: HTMLDivElement;
    let timeEl: HTMLDivElement;
    let statusEl: HTMLDivElement;
    let dotEl: HTMLSpanElement;
    let barOuter: HTMLDivElement;
    let barInner: HTMLDivElement;
    let digitColorCache = '#f9fafb';

    const design: TimerDesign = {
        id: 'classic',

        init(api: DesignAPI) {
            api.root.innerHTML = '';

            container = document.createElement('div');
            // container.style.minWidth = 'min(90vw, 640px)';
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

            // прогресс-бар для countdown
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
            const root = document.documentElement;
            const body = document.body as HTMLBodyElement | null;
            const digit =
                config.digitColor ||
                (config.theme === 'light' ? '#020617' : '#f9fafb');
            digitColorCache = digit;

            // прозрачность страницы (оверлей-режим)
            if (config.pageTransparent === true) {
                root.style.setProperty('--bg-color', 'transparent');
                // оставляем читаемый цвет текста в зависимости от темы
                if (config.theme === 'light') {
                    root.style.setProperty('--fg-color', '#020617');
                } else {
                    root.style.setProperty('--fg-color', '#f9fafb');
                }
                if (body) {
                    body.style.backgroundColor = 'transparent';
                }
            } else {
                // обычный режим: светлая / тёмная тема
                if (config.theme === 'light') {
                    root.style.setProperty('--bg-color', '#f9fafb');
                    root.style.setProperty('--fg-color', '#020617');
                    if (body) body.style.backgroundColor = '#f9fafb';
                } else {
                    root.style.setProperty('--bg-color', '#050810');
                    root.style.setProperty('--fg-color', '#f9fafb');
                    if (body) body.style.backgroundColor = '#050810';
                }
            }

            const accent = config.accentColor || '#00e0ff';
            // сохраняем accent в CSS-переменной, чтобы использовать в updateState
            root.style.setProperty('--accent-color', accent);
            root.style.setProperty('--digit-color', digit);

            container.style.borderColor = accent + '55';
            barInner.style.background = accent;
            labelEl.style.color = accent;
            timeEl.style.color = digit;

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

            // показывать/прятать статус
            statusEl.style.display = config.showStatus ? 'flex' : 'none';
        },

        updateState(state: TimerState) {
            if (!timeEl || !statusEl) return;

            const root = document.documentElement;
            const cssDigit =
                root.style.getPropertyValue('--digit-color') || digitColorCache;

            timeEl.textContent = formatTime(state.valueMs);

            const spans = statusEl.querySelectorAll('span');
            const textSpan = spans[spans.length - 1];

            const modeLabel =
                state.mode === 'countup'
                    ? 'COUNT UP'
                    : state.mode === 'countdown'
                        ? 'COUNTDOWN'
                        : 'EXTERNAL';
            const runningLabel = state.running ? 'RUNNING' : 'STOPPED';

            if (textSpan) {
                textSpan.textContent = `${modeLabel} · ${runningLabel}`;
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

                // цвет бар/времени
                if (clamped <= 0.1) {
                    // жёсткое предупреждение — всегда красный
                    barInner.style.background = '#f97373';
                    timeEl.style.color = '#fecaca';
                } else if (clamped <= 0.25) {
                    // мягкое предупреждение — жёлтый
                    barInner.style.background = '#facc15';
                    timeEl.style.color = '#fef3c7';
                } else {
                    const accent =
                        document.documentElement.style.getPropertyValue('--accent-color') || '#22d3ee';
                    barInner.style.background = accent;
                    // в обычном режиме используем выбранный цвет цифр
                    timeEl.style.color = cssDigit || 'var(--fg-color)';
                }
            } else {
                barInner.style.width = '0%';
                // вне countdown всегда используем digitColor
                timeEl.style.color = cssDigit || 'var(--fg-color)';
            }
        },
    };

    return design;
})();
