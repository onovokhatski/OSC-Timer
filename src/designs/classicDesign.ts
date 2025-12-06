import type { TimerDesign, DesignAPI, DisplayConfig, TimerState } from "./types";
import { formatTime, resolveDigitColor, resolveFontFamily, mapSize } from "./designUtils";

export const classicDesign: TimerDesign = (() => {
    let container: HTMLDivElement;
    let labelEl: HTMLDivElement;
    let timeEl: HTMLDivElement;
    let statusEl: HTMLDivElement;
    let dotEl: HTMLSpanElement;
    let barOuter: HTMLDivElement;
    let barInner: HTMLDivElement;

    let digitColorCache = "#f9fafb";

    const fontSizeMap = {
        sm: "3rem",
        md: "4rem",
        lg: "5rem",
        xl: "6.5rem",
    } as const;

    const design: TimerDesign = {
        id: "classic",

        init(api: DesignAPI) {
            api.root.innerHTML = "";

            container = document.createElement("div");
            container.style.maxWidth = "960px";
            container.style.padding = "1.5rem 2.5rem";
            container.style.borderRadius = "1.5rem";
            container.style.background = "rgba(15,23,42,0.9)";
            container.style.border = "1px solid rgba(148,163,184,0.4)";
            container.style.boxShadow = "0 24px 60px rgba(15,23,42,0.95)";
            container.style.backdropFilter = "blur(12px)";
            container.style.textAlign = "center";

            labelEl = document.createElement("div");
            labelEl.style.fontSize = "0.9rem";
            labelEl.style.textTransform = "uppercase";
            labelEl.style.letterSpacing = "0.18em";
            labelEl.style.marginBottom = "0.25rem";

            timeEl = document.createElement("div");
            timeEl.style.fontVariantNumeric = "tabular-nums";
            timeEl.style.fontWeight = "600";
            timeEl.style.letterSpacing = "0.06em";
            timeEl.style.margin = "0.5rem 0 0.75rem 0";
            timeEl.style.padding = "0 0 0 3%";
            timeEl.style.fontSize = "5rem";
            timeEl.style.display = "flex";
            timeEl.style.alignItems = "center";
            // timeEl.style.justifyContent = "center";
            timeEl.style.whiteSpace = "nowrap";
            timeEl.style.width = "8ch";
            timeEl.style.height = "1.2em";
            timeEl.style.lineHeight = "1";
            timeEl.textContent = "00:00";

            barOuter = document.createElement("div");
            barOuter.style.position = "relative";
            barOuter.style.height = "6px";
            barOuter.style.borderRadius = "999px";
            barOuter.style.overflow = "hidden";
            barOuter.style.background = "rgba(15,23,42,1)";
            barOuter.style.margin = "0 auto";
            barOuter.style.maxWidth = "420px";

            barInner = document.createElement("div");
            barInner.style.height = "100%";
            barInner.style.width = "0%";
            barInner.style.borderRadius = "inherit";
            barInner.style.transition = "width 120ms linear";

            barOuter.appendChild(barInner);

            statusEl = document.createElement("div");
            statusEl.style.marginTop = "0.75rem";
            statusEl.style.fontSize = "0.9rem";
            statusEl.style.letterSpacing = "0.08em";
            statusEl.style.textTransform = "uppercase";
            statusEl.style.display = "flex";
            statusEl.style.alignItems = "center";
            statusEl.style.justifyContent = "center";
            statusEl.style.gap = "0.4rem";

            dotEl = document.createElement("span");
            dotEl.style.width = "0.5rem";
            dotEl.style.height = "0.5rem";
            dotEl.style.borderRadius = "999px";
            dotEl.style.display = "inline-block";
            dotEl.style.opacity = "0.4";
            dotEl.style.transition =
                "opacity 120ms ease-out, transform 120ms ease-out";
            dotEl.style.transformOrigin = "center";

            const textSpan = document.createElement("span");

            statusEl.appendChild(dotEl);
            statusEl.appendChild(textSpan);

            container.appendChild(labelEl);
            container.appendChild(timeEl);
            container.appendChild(barOuter);
            container.appendChild(statusEl);

            api.root.appendChild(container);
        },

        applyConfig(config: DisplayConfig) {
            const digit = resolveDigitColor(config, "#f9fafb");
            digitColorCache = digit;

            if (config.pageTransparent) {
                container.style.background = "transparent";
                container.style.boxShadow = "none";
                barOuter.style.background = "rgba(15,23,42,0.35)";
            } else {
                if (config.theme === "light") {
                    container.style.background = "rgba(249,250,251,0.96)";
                    container.style.boxShadow = "0 24px 60px rgba(15,23,42,0.25)";
                    barOuter.style.background = "rgba(148,163,184,0.35)";
                } else {
                    container.style.background = "rgba(15,23,42,0.9)";
                    container.style.boxShadow = "0 24px 60px rgba(15,23,42,0.95)";
                    barOuter.style.background = "rgba(15,23,42,1)";
                }
            }

            const root = document.documentElement;

            // вычисляем акцент ОДИН раз прямо в месте использования
            root.style.setProperty(
                "--accent-color",
                config.accentColor ?? "#00e0ff"
            );
            root.style.setProperty("--digit-color", digit);

            container.style.borderColor =
                (config.accentColor ?? "#00e0ff") + "55";
            barInner.style.background = config.accentColor ?? "#00e0ff";
            labelEl.style.color = config.accentColor ?? "#00e0ff";

            timeEl.style.color = digit;

            timeEl.style.fontFamily = resolveFontFamily(config);

            timeEl.style.fontSize = mapSize(config.size, fontSizeMap);

            labelEl.textContent = config.label || "SHOW TIMER";
            statusEl.style.display = config.showStatus ? "flex" : "none";
        },

        updateState(state: TimerState) {
            if (!timeEl || !statusEl) return;

            const root = document.documentElement;
            const cssDigit =
                root.style.getPropertyValue("--digit-color") ||
                digitColorCache;

            const formatted = formatTime(state.valueMs);
            timeEl.textContent = formatted;

            // auto width: 8ch if HH:MM:SS, 5ch if MM:SS
            if (formatted.length > 5) {
                timeEl.style.width = "8ch";   // includes hours
            } else {
                timeEl.style.width = "5ch";   // minutes + seconds only
            }

            const spans = statusEl.querySelectorAll("span");
            const textSpan = spans[spans.length - 1];

            const modeLabel =
                state.mode === "countup"
                    ? "COUNT UP"
                    : state.mode === "countdown"
                        ? "COUNTDOWN"
                        : "EXTERNAL";

            const runningLabel = state.running ? "RUNNING" : "STOPPED";

            if (textSpan) {
                textSpan.textContent = `${modeLabel} · ${runningLabel}`;
            }

            if (state.running) {
                dotEl.style.opacity = "1";
                dotEl.style.transform = "scale(1.3)";
            } else {
                dotEl.style.opacity = "0.4";
                dotEl.style.transform = "scale(1)";
            }

            if (
                state.mode === "countdown" &&
                state.durationMs &&
                state.durationMs > 0
            ) {
                const ratio = state.valueMs / state.durationMs;
                const clamped = Math.max(0, Math.min(1, ratio));
                barInner.style.width = `${clamped * 100}%`;

                if (clamped <= 0.1) {
                    barInner.style.background = "#f97373";
                    timeEl.style.color = "#fecaca";
                } else if (clamped <= 0.25) {
                    barInner.style.background = "#facc15";
                    timeEl.style.color = "#fef3c7";
                } else {
                    barInner.style.background =
                        root.style.getPropertyValue("--accent-color") ||
                        "#22d3ee";
                    timeEl.style.color = cssDigit;
                }
            } else {
                barInner.style.width = "0%";
                timeEl.style.color = cssDigit;
            }
        },
    };

    return design;
})();
