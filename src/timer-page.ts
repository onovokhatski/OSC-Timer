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
// rootEl.style.background = 'transparent';
rootEl.innerHTML = "";
rootEl.removeAttribute("style");
rootEl.style.background = "transparent";
rootEl.style.display = "flex";
rootEl.style.alignItems = "center";
rootEl.style.justifyContent = "center";
rootEl.style.width = "100%";
rootEl.style.height = "100%";

function applyPageTheme(config: DisplayConfig) {
    const html = document.documentElement;
    const body = document.body;

    const isTransparent = config.pageTransparent === true;
    const theme = config.theme ?? "dark";

    if (isTransparent) {
        html.style.backgroundColor = "transparent";
        body.style.backgroundColor = "transparent";
        html.style.setProperty("--bg-color", "transparent");
        html.style.setProperty(
            "--fg-color",
            theme === "light" ? "#020617" : "#f9fafb"
        );
    } else {
        const bg = theme === "light" ? "#f9fafb" : "#020617";
        const fg = theme === "light" ? "#020617" : "#f9fafb";
        html.style.backgroundColor = bg;
        body.style.backgroundColor = bg;
        html.style.setProperty("--bg-color", bg);
        html.style.setProperty("--fg-color", fg);
    }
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

// ws.addEventListener('message', (event) => {
//     try {
//         const payload = JSON.parse(event.data as string) as {
//             type: 'tick';
//             state: TimerState;
//             config: DisplayConfig;
//         };
//
//         const { state, config } = payload;
//
//         ensureDesign(config.designId, config);
//
//         if (activeDesign) {
//             activeDesign.applyConfig(config);
//             activeDesign.updateState(state);
//         }
//     } catch (e) {
//         console.error('Invalid message from WebSocket:', e);
//     }
// });

// ws.addEventListener("message", (event) => {
//     try {
//         const payload = JSON.parse(event.data);
//
//         // Принимаем только тип "tick"
//         if (!payload || payload.type !== "tick") {
//             // Игнорируем всё, что не tick
//             return;
//         }
//
//         // Проверяем наличие state
//         if (!payload.state || typeof payload.state.valueMs !== "number") {
//             console.warn("WS message missing valid state:", payload);
//             return;
//         }
//
//         // Проверяем наличие config
//         if (!payload.config || !payload.config.designId) {
//             console.warn("WS message missing valid config:", payload);
//             return;
//         }
//
//         const state = payload.state as TimerState;
//         const config = payload.config as DisplayConfig;
//
//         // Выбор дизайна
//         ensureDesign(config.designId, config);
//
//         if (activeDesign) {
//             activeDesign.applyConfig(config);
//             activeDesign.updateState(state);
//         }
//
//     } catch (e) {
//         console.error("Invalid message from WebSocket:", e);
//     }
// });

ws.addEventListener("message", (event) => {
    try {
        const payload = JSON.parse(event.data);

        // Разрешаем два типа сообщений
        if (!payload || (payload.type !== "tick" && payload.type !== "config")) {
            return;
        }

        // ----- CONFIG МЕССЕДЖ -----
        if (payload.type === "config") {
            const config = payload.config as DisplayConfig;
            applyPageTheme(config);
            ensureDesign(config.designId, config);

            if (activeDesign) {
                activeDesign.applyConfig(config);
            }
            return;
        }

        // ----- TICK МЕССЕДЖ -----
        // Проверяем наличие state
        if (!payload.state || typeof payload.state.valueMs !== "number") {
            console.warn("WS message missing valid state:", payload);
            return;
        }

        // Проверяем наличие config
        if (!payload.config || !payload.config.designId) {
            console.warn("WS message missing valid config:", payload);
            return;
        }

        const state = payload.state as TimerState;
        const config = payload.config as DisplayConfig;

        applyPageTheme(config);
        ensureDesign(config.designId, config);

        if (activeDesign) {
            activeDesign.applyConfig(config);
            activeDesign.updateState(state);
        }

    } catch (e) {
        console.error("Invalid message from WebSocket:", e);
    }
});
