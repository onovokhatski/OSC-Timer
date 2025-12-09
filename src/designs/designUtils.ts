import type { DisplayConfig } from "./types";

export function formatTime(ms: number): string {
    const totalSec = Math.floor(ms / 1000);
    const hours = Math.floor(totalSec / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    const pad = (n: number) => n.toString().padStart(2, "0");

    return hours > 0
        ? `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
        : `${pad(minutes)}:${pad(seconds)}`;
}

export function resolveDigitColor(
    config: DisplayConfig,
    fallback: string
): string {
    if (config.digitColor) return config.digitColor;
    if (config.theme === "light") return "#020617";
    return fallback;
}

export function resolveFontFamily(config: DisplayConfig): string {
    return config.fontFamily ?? "system-ui, sans-serif";
}

export function mapSize<T extends string>(
    size: DisplayConfig["size"] | undefined,
    map: Record<NonNullable<DisplayConfig["size"]>, T>,
    defaultKey: NonNullable<DisplayConfig["size"]> = "lg"
): T {
    const key = (size ?? defaultKey) as NonNullable<DisplayConfig["size"]>;
    return map[key];
}
