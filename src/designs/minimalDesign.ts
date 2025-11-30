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

    // --- helpers to avoid duplicated fragments ---
    const setPageBackground = (bg: string, fg: string, transparent: boolean) => {
        const html = document.documentElement;
        const body = document.body;

        html.style.setProperty("--bg-color", transparent ? "transparent" : bg);
        html.style.setProperty("--fg-color", fg);

        body.style.backgroundColor = transparent ? "transparent" : bg;
        if (rootEl) rootEl.style.backgroundColor = transparent ? "transparent" : bg;
    };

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
            rootEl.style.backgroundColor = "var(--bg-color, #000000)";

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
            if (config.pageTransparent) {
                // overlay mode
                setPageBackground(
                    "#000000",
                    config.theme === "light" ? "#020617" : "#f9fafb",
                    true
                );
            } else {
                // normal mode
                const bg = config.theme === "light" ? "#f9fafb" : "#000000";
                const fg = config.theme === "light" ? "#020617" : "#f9fafb";
                setPageBackground(bg, fg, false);
            }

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
