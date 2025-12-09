import { describe, it, expect } from "vitest";
import {
    formatTime,
    resolveDigitColor,
    resolveFontFamily,
    mapSize,
} from "./designUtils";
import type { DisplayConfig } from "./types";

describe("formatTime", () => {
    it("форматирует минуты и секунды (MM:SS)", () => {
        // 65 000 мс = 1 минута 5 секунд
        expect(formatTime(65_000)).toBe("01:05");
    });

    it("форматирует часы (HH:MM:SS)", () => {
        // 3 661 000 мс = 1 час, 1 минута, 1 секунда
        expect(formatTime(3_661_000)).toBe("01:01:01");
    });

    it("округляет вниз до целых секунд", () => {
        // 1.9 секунды -> 01 секунда
        expect(formatTime(1_900)).toBe("00:01");
    });

    it("возвращает 00:00 при нуле", () => {
        expect(formatTime(0)).toBe("00:00");
    });
});

describe("resolveDigitColor", () => {
    const baseConfig: Partial<DisplayConfig> = {};

    it("использует digitColor, если он задан", () => {
        const cfg: DisplayConfig = {
            ...baseConfig,
            digitColor: "#ff0000",
            theme: "dark",
            size: "lg",
            // остальные поля можно опустить, если они опциональны
        } as DisplayConfig;

        expect(resolveDigitColor(cfg, "#f9fafb")).toBe("#ff0000");
    });

    it("для светлой темы по умолчанию даёт тёмный цвет", () => {
        const cfg = {
            theme: "light",
            size: "lg",
        } as DisplayConfig;

        expect(resolveDigitColor(cfg, "#f9fafb")).toBe("#020617");
    });

    it("для тёмной темы использует fallback, если digitColor не задан", () => {
        const cfg = {
            theme: "dark",
            size: "lg",
        } as DisplayConfig;

        expect(resolveDigitColor(cfg, "#f9fafb")).toBe("#f9fafb");
    });
});

describe("resolveFontFamily", () => {
    it("возвращает кастомный шрифт, если он задан", () => {
        const cfg = {
            fontFamily: "MyCustomFont, sans-serif",
        } as DisplayConfig;

        expect(resolveFontFamily(cfg)).toBe("MyCustomFont, sans-serif");
    });

    it("по умолчанию возвращает system-ui стек", () => {
        const cfg = {} as DisplayConfig;

        expect(resolveFontFamily(cfg)).toBe("system-ui, sans-serif");
    });
});

describe("mapSize", () => {
    const map = {
        sm: "SM-VALUE",
        md: "MD-VALUE",
        lg: "LG-VALUE",
        xl: "XL-VALUE",
    } as const;

    it("корректно мапит sm/md/lg/xl", () => {
        expect(mapSize("sm", map)).toBe("SM-VALUE");
        expect(mapSize("md", map)).toBe("MD-VALUE");
        expect(mapSize("lg", map)).toBe("LG-VALUE");
        expect(mapSize("xl", map)).toBe("XL-VALUE");
    });

    it("использует defaultKey (lg), если size не задан", () => {
        expect(mapSize(undefined, map)).toBe("LG-VALUE");
    });

    it("можно поменять defaultKey", () => {
        expect(mapSize(undefined, map, "md")).toBe("MD-VALUE");
    });
});
