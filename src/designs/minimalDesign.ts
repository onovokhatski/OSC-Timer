// src/designs/minimalDesign.ts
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

export const minimalDesign: TimerDesign = (() => {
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
            const body = document.body as HTMLBodyElement;


            // Прозрачный фон страницы (оверлей-режим)
            if (config.pageTransparent === true) {
                root.style.setProperty('--bg-color', 'transparent');
                root.style.setProperty('--fg-color', config.accentColor || '#f9fafb');
                body.style.backgroundColor = 'transparent';
            } else {
                // Обычный режим: светлая/тёмная тема
                if (config.theme === 'light') {
                    root.style.setProperty('--bg-color', '#f9fafb');
                    root.style.setProperty('--fg-color', '#020617');
                    body.style.backgroundColor = '#f9fafb';
                } else {
                    root.style.setProperty('--bg-color', '#000000');
                    root.style.setProperty('--fg-color', '#f9fafb');
                    body.style.backgroundColor = '#000000';
                }
            }

            timeEl.style.color = config.digitColor || config.accentColor || '#f9fafb';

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
