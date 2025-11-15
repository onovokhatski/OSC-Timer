// src/designs/circularDesign.ts
import type { TimerDesign, DesignAPI, DisplayConfig, TimerState } from "./types";

const RADIUS = 80;
const CENTER = 100;
const STROKE_WIDTH = 16; // толщина сегмента
const SEGMENTS = 12;
const INNER_RADIUS = RADIUS - STROKE_WIDTH;

// формат времени проекта: часы показываем только если > 0
function formatTime(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  const pad = (n: number) => n.toString().padStart(2, "0");

  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

  return `${pad(minutes)}:${pad(seconds)}`;
}

export const circularDesign: TimerDesign = (() => {
  let container: HTMLDivElement;
  let svg: SVGSVGElement;
  let segmentPaths: SVGPathElement[] = [];
  let timeEl: HTMLDivElement;
  let innerCircle: SVGCircleElement;
  let outerCircle: SVGCircleElement;

  let currentAccent = "#22d3ee";
  // немного более светлый трек
  const trackColor = "rgba(30,41,59,0.9)";

  // геометрия сегментов
  const circumference = 2 * Math.PI * RADIUS;
  const innerCircumference = 2 * Math.PI * INNER_RADIUS;

  const gapArc = circumference * 0.01; // 1% длины окружности — зазор
  const segmentArc = (circumference - gapArc * SEGMENTS) / SEGMENTS;

  const gapAngle = gapArc / RADIUS;
  const segmentAngle = segmentArc / RADIUS;

  // базовый угол: старт сверху, с симметричным зазором
  const baseAngle = -Math.PI / 2 + gapAngle / 2;

  const design: TimerDesign = {
    id: "circular",

    init(api: DesignAPI) {
      api.root.innerHTML = "";
      segmentPaths = [];

      // контейнер
      container = document.createElement("div");
      container.style.position = "relative";
      container.style.width = "min(90vmin, 700px)";
      container.style.height = "min(90vmin, 700px)";
      container.style.margin = "0 auto";
      container.style.borderRadius = "50%";
      container.style.display = "flex";
      container.style.alignItems = "center";
      container.style.justifyContent = "center";
      container.style.background =
        "radial-gradient(circle, #020617 0, #020617 60%, #000000 100%)";
      container.style.boxShadow = "0 32px 80px rgba(0,0,0,0.85)";
      api.root.appendChild(container);

      // SVG
      svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 200 200");
      svg.style.width = "90%";
      svg.style.height = "90%";
      svg.style.position = "absolute";
      svg.style.left = "50%";
      svg.style.top = "50%";
      svg.style.transform = "translate(-50%, -50%)";

      // внешнее кольцо — основного (активного) цвета
      outerCircle = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "circle",
      );
      outerCircle.setAttribute("cx", String(CENTER));
      outerCircle.setAttribute("cy", String(CENTER));
      outerCircle.setAttribute("r", String(RADIUS + STROKE_WIDTH));
      outerCircle.setAttribute("fill", "none");
      outerCircle.setAttribute("stroke", currentAccent);
      outerCircle.setAttribute("stroke-width", "3");

      // внутреннее кольцо — прогресс бар
      innerCircle = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "circle",
      );
      innerCircle.setAttribute("cx", String(CENTER));
      innerCircle.setAttribute("cy", String(CENTER));
      innerCircle.setAttribute("r", String(INNER_RADIUS));
      innerCircle.setAttribute("fill", "none");
      innerCircle.setAttribute("stroke", currentAccent);
      innerCircle.setAttribute("stroke-width", "3");
      innerCircle.setAttribute("stroke-linecap", "round");
      innerCircle.setAttribute(
        "stroke-dasharray",
        String(innerCircumference),
      );
      innerCircle.setAttribute(
        "stroke-dashoffset",
        String(innerCircumference),
      );
      innerCircle.setAttribute("transform", `rotate(-90 ${CENTER} ${CENTER})`);

      svg.appendChild(outerCircle);
      svg.appendChild(innerCircle);

      // 12 сегментов как отдельные дуги
      for (let i = 0; i < SEGMENTS; i++) {
        const startAngle = baseAngle + i * (segmentAngle + gapAngle);
        const endAngle = startAngle + segmentAngle;

        const x1 = CENTER + RADIUS * Math.cos(startAngle);
        const y1 = CENTER + RADIUS * Math.sin(startAngle);
        const x2 = CENTER + RADIUS * Math.cos(endAngle);
        const y2 = CENTER + RADIUS * Math.sin(endAngle);

        const path = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "path",
        );
        const d = `M ${x1} ${y1} A ${RADIUS} ${RADIUS} 0 0 1 ${x2} ${y2}`;
        path.setAttribute("d", d);
        path.setAttribute("fill", "none");
        path.setAttribute("stroke-width", String(STROKE_WIDTH));
        path.setAttribute("stroke-linecap", "butt"); // без скругления
        path.setAttribute("stroke", trackColor); // трек по умолчанию

        segmentPaths.push(path);
        svg.appendChild(path);
      }

      // время в центре
      timeEl = document.createElement("div");
      timeEl.style.position = "absolute";
      timeEl.style.left = "50%";
      timeEl.style.top = "50%";
      timeEl.style.transform = "translate(-50%, -50%)";
      timeEl.style.fontSize = "5.6rem";
      timeEl.style.fontFamily = "system-ui, sans-serif";
      timeEl.style.fontVariantNumeric = "tabular-nums";
      timeEl.style.fontWeight = "800";
      timeEl.style.letterSpacing = "0.15em";
      timeEl.style.color = currentAccent;

      container.appendChild(svg);
      container.appendChild(timeEl);
    },

    applyConfig(config: DisplayConfig) {
      currentAccent = config.accentColor || "#22d3ee";
      timeEl.style.color = currentAccent;
      outerCircle.setAttribute("stroke", currentAccent);
      innerCircle.setAttribute("stroke", currentAccent);

      switch (config.size) {
        case "sm":
          container.style.transform = "scale(0.8)";
          break;
        case "md":
          container.style.transform = "scale(0.9)";
          break;
        case "lg":
          container.style.transform = "scale(1)";
          break;
        case "xl":
          container.style.transform = "scale(1.15)";
          break;
      }
    },

    updateState(state: TimerState) {
        timeEl.textContent = formatTime(state.valueMs);
      // общее время в секундах с долями
      const totalSecFloat = state.valueMs / 1000;
      const totalSec = Math.floor(totalSecFloat);

      // секунды внутри текущей минуты
      const secInMinuteFloat = totalSecFloat % 60;
      const secInMinute = totalSec % 60;

      // каждый сегмент = 5 секунд:
      // 0–4  сек  → 0 сегментов
      // 5–9  сек  → 1 сегмент
      // ...
      let segmentsOn = Math.floor(secInMinute / 5);

      // на 60-й секунде (secInMinute = 0 после %60) зажигаем все сегменты,
      // но только если totalSec > 0, игнорируя первую секунду старта
      if (secInMinute === 0 && totalSec > 0) {
        segmentsOn = SEGMENTS;
      }

      if (segmentsOn < 0) segmentsOn = 0;
      if (segmentsOn > SEGMENTS) segmentsOn = SEGMENTS;

      // прогресс для внутреннего кольца (0..1 за минуту), плавно по миллисекундам
      let ratio = secInMinuteFloat / 60;
      if (secInMinute === 0 && totalSec > 0) {
        // в момент перехода на новую минуту — полный круг
        ratio = 1;
      }
      if (ratio < 0) ratio = 0;
      if (ratio > 1) ratio = 1;

      const offset = innerCircumference * (1 - ratio);
      innerCircle.setAttribute("stroke-dashoffset", String(offset));

      // флаг: последние 10 секунд минуты — только для countdown
      const isCountdown = state.mode === "countdown";
      const inLast10 = isCountdown && secInMinute >= 50;
      // значение для пульсации (0.95–1.15)
      const pulse =
        inLast10 ? 0.95 + 0.2 * Math.sin(state.valueMs / 150) : 1;

      segmentPaths.forEach((path, index) => {
        const isActive = index < segmentsOn;
        const color = isActive ? currentAccent : trackColor;
        path.setAttribute("stroke", color);

        // пульсация толщины только для активных сегментов в последние 10 секунд countdown
        const width =
          isActive && inLast10 ? STROKE_WIDTH * pulse : STROKE_WIDTH;
        path.setAttribute("stroke-width", String(width));
      });
    },
  };

  return design;
})();
