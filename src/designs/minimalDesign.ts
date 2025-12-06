import type { TimerDesign, DesignAPI, DisplayConfig, TimerState } from "./types";
import { formatTime, resolveDigitColor, resolveFontFamily, mapSize } from "./designUtils";

export const minimalDesign: TimerDesign = (() => {
    let timeEl: HTMLDivElement;
    let rootEl: HTMLDivElement;

    const fontSizeMap = {
        sm: "3.5rem",
        md: "5rem",
        lg: "7rem",
        xl: "9rem",
    } as const;

    const design: TimerDesign = {
        id: "minimal",

        init(api: DesignAPI) {
            api.root.innerHTML = "";

            rootEl = api.root as HTMLDivElement;
            rootEl.style.display = "flex";
            rootEl.style.alignItems = "center";
            rootEl.style.justifyContent = "center";
            rootEl.style.width = "100%";
            rootEl.style.height = "100%";
            rootEl.style.backgroundColor = "transparent";

            timeEl = document.createElement("div");
            timeEl.style.fontVariantNumeric = "tabular-nums";
            timeEl.style.fontWeight = "700";
            timeEl.style.letterSpacing = "0.08em";
            timeEl.style.fontSize = "7rem";
            timeEl.style.textAlign = "center";
            timeEl.style.color = "#f9fafb";
            timeEl.textContent = "00:00";

            rootEl.appendChild(timeEl);
        },

        applyConfig(config: DisplayConfig) {
            // digits
            timeEl.style.color = resolveDigitColor(config, "#f9fafb");

            // font
            timeEl.style.fontFamily = resolveFontFamily(config);

            // size
            timeEl.style.fontSize = mapSize(config.size, fontSizeMap);
        },

        updateState(state: TimerState) {
            if (timeEl) timeEl.textContent = formatTime(state.valueMs);
        },
    };

    return design;
})();
