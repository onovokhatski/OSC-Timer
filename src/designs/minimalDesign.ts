// src/designs/minimalDesign.ts
import type { TimerDesign, DesignAPI, DisplayConfig, TimerState } from "./types";

function formatTime(ms: number): string {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const pad = (n: number) => n.toString().padStart(2, "0");

    return hours > 0
        ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
        : `${pad(minutes)}:${pad(seconds)}`;
}

export const minimalDesign: TimerDesign = (() => {
    let timeEl: HTMLDivElement;
    let rootEl: HTMLDivElement;

    const resolveDigitColor = (config: DisplayConfig) =>
        config.digitColor ??
        (config.theme === "light" ? "#020617" : "#f9fafb");

    const resolveFontFamily = (config: DisplayConfig) =>
        config.fontFamily ?? "system-ui, sans-serif";

    const resolveFontSize = (size?: DisplayConfig["size"]) => {
        const sizeMap = {
            sm: "3.5rem",
            md: "5rem",
            lg: "7rem",
            xl: "9rem",
        } as const;

        return sizeMap[size ?? "lg"];
    };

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
            timeEl.style.color = resolveDigitColor(config);

            // font
            timeEl.style.fontFamily = resolveFontFamily(config);

            // size
            timeEl.style.fontSize = resolveFontSize(config.size);
        },

        updateState(state: TimerState) {
            if (timeEl) timeEl.textContent = formatTime(state.valueMs);
        },
    };

    return design;
})();
