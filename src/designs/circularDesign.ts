// src/designs/circularDesign.ts
import type { TimerDesign, DesignAPI, DisplayConfig, TimerState } from "./types";

const RADIUS = 80;
const CENTER = 100;
const STROKE_WIDTH = 16;
const SEGMENTS = 12;
const INNER_RADIUS = RADIUS - STROKE_WIDTH;

function formatTime(ms: number): string {
    const totalSec = Math.floor(ms / 1000);
    const hours = Math.floor(totalSec / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    const pad = (n: number) => n.toString().padStart(2, "0");

    return hours > 0
        ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
        : `${pad(minutes)}:${pad(seconds)}`;
}

export const circularDesign: TimerDesign = (() => {
    let container: HTMLDivElement;
    let svg: SVGSVGElement;
    let segmentPaths: SVGPathElement[] = [];
    let timeEl: HTMLDivElement;
    let innerCircle: SVGCircleElement;
    let outerCircle: SVGCircleElement;

    let currentAccent = "#22d3ee";

    const trackColor = "rgba(30,41,59,0.9)";

    const circumference = 2 * Math.PI * RADIUS;
    const innerCircumference = 2 * Math.PI * INNER_RADIUS;

    const gapArc = circumference * 0.01;
    const segmentArc = (circumference - gapArc * SEGMENTS) / SEGMENTS;

    const gapAngle = gapArc / RADIUS;
    const segmentAngle = segmentArc / RADIUS;
    const baseAngle = -Math.PI / 2 + gapAngle / 2;

    //
    // ─────────────────────────────────────────────
    // Helpers to remove duplication
    // ─────────────────────────────────────────────
    //

    const applyPageTransparency = (isTransparent: boolean, theme: DisplayConfig["theme"]) => {
        const html = document.documentElement;
        const body = document.body;

        if (isTransparent) {
            html.style.backgroundColor = "transparent";
            body.style.backgroundColor = "transparent";
        } else {
            const solid = theme === "light" ? "#f9fafb" : "#020617";
            html.style.backgroundColor = solid;
            body.style.backgroundColor = solid;
        }
    };

    const applyFont = (font: string | undefined) => {
        timeEl.style.fontFamily = font ?? "system-ui, sans-serif";
    };

    const applyDigitColor = (digitColor: string | undefined) => {
        timeEl.style.color = digitColor ?? "#e5f9ff";
    };

    const applySize = (size: DisplayConfig["size"]) => {
        const key = size ?? "lg";

        const scaleMap = {
            sm: 0.8,
            md: 0.9,
            lg: 1,
            xl: 1.15,
        } as const;

        const fontSizeMap = {
            sm: "2.6rem",
            md: "3.0rem",
            lg: "3.2rem",
            xl: "3.8rem",
        } as const;

        // масштабируем кольцо
        container.style.transform = `scale(${scaleMap[key]})`;
        // и одновременно меняем размер цифр
        if (timeEl) {
            timeEl.style.fontSize = fontSizeMap[key];
        }
    };

    //
    // ─────────────────────────────────────────────
    // MAIN DESIGN IMPLEMENTATION
    // ─────────────────────────────────────────────
    //
    const design: TimerDesign = {
        id: "circular",

        init(api: DesignAPI) {
            api.root.innerHTML = "";
            segmentPaths = [];

            container = document.createElement("div");
            container.style.position = "relative";
            container.style.width = "min(90vmin, 700px)";
            container.style.height = "min(90vmin, 700px)";
            container.style.margin = "0 auto";
            container.style.borderRadius = "50%";

            container.style.background = "transparent";
            container.style.border = "40px solid rgba(5,12,32,0.1)";
            container.style.boxSizing = "border-box";

            container.style.boxShadow =
                "0 30px 60px rgba(0,0,0,0.75), inset 0 0 40px rgba(0,0,0,0.8)";

            api.root.appendChild(container);

            svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            svg.setAttribute("viewBox", "0 0 200 200");
            svg.style.width = "100%";
            svg.style.height = "100%";
            svg.style.position = "absolute";
            svg.style.left = "50%";
            svg.style.top = "50%";
            svg.style.transform = "translate(-50%, -50%)";

            outerCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            outerCircle.setAttribute("cx", String(CENTER));
            outerCircle.setAttribute("cy", String(CENTER));
            outerCircle.setAttribute("r", String(RADIUS + STROKE_WIDTH));
            outerCircle.setAttribute("fill", "none");
            outerCircle.setAttribute("stroke", "#0f172a");
            outerCircle.setAttribute("stroke-width", "4");
            outerCircle.setAttribute("opacity", "0.9");

            innerCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            innerCircle.setAttribute("cx", String(CENTER));
            innerCircle.setAttribute("cy", String(CENTER));
            innerCircle.setAttribute("r", String(INNER_RADIUS));
            innerCircle.setAttribute("fill", "none");
            innerCircle.setAttribute("stroke", currentAccent);
            innerCircle.setAttribute("stroke-width", "6");
            innerCircle.setAttribute("stroke-linecap", "butt");
            innerCircle.setAttribute("stroke-dasharray", String(innerCircumference));
            innerCircle.setAttribute("stroke-dashoffset", String(innerCircumference));
            innerCircle.setAttribute("transform", `rotate(-90 ${CENTER} ${CENTER})`);

            svg.appendChild(outerCircle);
            svg.appendChild(innerCircle);

            for (let i = 0; i < SEGMENTS; i++) {
                const startAngle = baseAngle + i * (segmentAngle + gapAngle);
                const endAngle = startAngle + segmentAngle;

                const x1 = CENTER + RADIUS * Math.cos(startAngle);
                const y1 = CENTER + RADIUS * Math.sin(startAngle);
                const x2 = CENTER + RADIUS * Math.cos(endAngle);
                const y2 = CENTER + RADIUS * Math.sin(endAngle);

                const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
                const d = `M ${x1} ${y1} A ${RADIUS} ${RADIUS} 0 0 1 ${x2} ${y2}`;
                path.setAttribute("d", d);
                path.setAttribute("fill", "none");
                path.setAttribute("stroke-width", String(STROKE_WIDTH));
                path.setAttribute("stroke-linecap", "butt");
                path.setAttribute("stroke", trackColor);
                path.setAttribute("opacity", "0.9");

                segmentPaths.push(path);
                svg.appendChild(path);
            }

            container.appendChild(svg);

            timeEl = document.createElement("div");
            timeEl.style.position = "absolute";
            timeEl.style.left = "50%";
            timeEl.style.top = "50%";
            timeEl.style.transform = "translate(-50%, -50%)";
            timeEl.style.zIndex = "10";
            timeEl.style.background = "transparent";
            timeEl.style.fontSize = "3.2rem";
            timeEl.style.fontVariantNumeric = "tabular-nums";
            timeEl.style.fontWeight = "800";
            timeEl.style.letterSpacing = "0.15em";
            timeEl.style.fontFamily = "system-ui, sans-serif";
            timeEl.style.color = "#e5f9ff";

            api.root.appendChild(timeEl);
        },

        applyConfig(config: DisplayConfig) {
            currentAccent = config.accentColor ?? "#22d3ee";

            innerCircle.setAttribute("stroke", currentAccent);

            applyDigitColor(config.digitColor);
            applyFont(config.fontFamily);
            applySize(config.size);
            applyPageTransparency(config.pageTransparent === true, config.theme);
        },

        updateState(state: TimerState) {
            timeEl.textContent = formatTime(state.valueMs);

            const totalSecFloat = state.valueMs / 1000;
            const totalSec = Math.floor(totalSecFloat);

            const secInMinuteFloat = totalSecFloat % 60;
            const secInMinute = totalSec % 60;

            let segmentsOn = Math.floor(secInMinute / 5);

            if (secInMinute === 0 && totalSec > 0) {
                segmentsOn = SEGMENTS;
            }

            segmentsOn = Math.min(Math.max(segmentsOn, 0), SEGMENTS);

            let ratio = secInMinuteFloat / 60;
            if (secInMinute === 0 && totalSec > 0) {
                ratio = 1;
            }
            // аккуратно ограничиваем в пределах [0, 1] без коэффициентов
            ratio = Math.max(0, Math.min(1, ratio));

            const offset = innerCircumference * (1 - ratio);
            innerCircle.setAttribute("stroke-dashoffset", String(offset));

            const isCountdown = state.mode === "countdown";
            const inLast10 = isCountdown && state.valueMs <= 10_000 && state.valueMs > 0;

            const pulseMult =
                inLast10 ? 0.95 + 0.15 * Math.sin(state.valueMs / 150) : 1;

            segmentPaths.forEach((path, index) => {
                const isActive = index < segmentsOn;

                path.setAttribute("stroke", isActive ? currentAccent : trackColor);
                path.setAttribute("opacity", isActive ? "1" : "0.9");

                const width = isActive && inLast10 ? STROKE_WIDTH * pulseMult : STROKE_WIDTH;
                path.setAttribute("stroke-width", String(width));
            });
        },
    };

    return design;
})();
