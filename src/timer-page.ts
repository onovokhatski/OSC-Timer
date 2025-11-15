// src/timer-page.ts

import { classicDesign } from './designs/classicDesign';
import { minimalDesign } from './designs/minimalDesign';
import { circularDesign } from './designs/circularDesign';
import type { TimerDesign, TimerState, DisplayConfig } from './designs/types';

const designs: Record<string, TimerDesign> = {
    classic: classicDesign,
    minimal: minimalDesign,
    circular: circularDesign,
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

// WebSocket к машине, где запущен Electron
const { hostname } = new URL(window.location.href);
const wsUrl = `ws://${hostname}:12345`;
console.log('Connecting to WebSocket:', wsUrl);

const ws = new WebSocket(wsUrl);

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
