// src/settings/storage.ts

// ---------- Типы настроек ----------

export type CountdownSettings = {
    minutes: number;
    seconds: number;
};

export type OscSettings = {
    localAddress: string;
    localPort: number;
    remoteAddress: string;
    remotePort: number;
    outEnabled: boolean;
    outAddress: string;
};

export type HttpSettings = {
    enabled: boolean;
    port: number;
};

export type DisplaySettings = {
    designId: "classic" | "minimal" | "circular";
    theme: "dark" | "light";
    accentColor: string;
    digitColor: string;
    pageTransparent: boolean;
    fontFamily: string;
    size: "sm" | "md" | "lg" | "xl";
    label: string;
    showStatus: boolean;
};

export type TimerModeSetting = "countup" | "countdown" | "external";

export type AppSettings = {
    countdown?: CountdownSettings;
    osc?: OscSettings;
    http?: HttpSettings;
    display?: DisplaySettings;
    timerMode?: TimerModeSetting;
};

const SETTINGS_KEY = "osc-timer:settings:v1";

// ---------- Базовые helpers ----------

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

export function loadAppSettings(): AppSettings {
    try {
        const raw = window.localStorage.getItem(SETTINGS_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        if (!isRecord(parsed)) return {};
        return parsed as AppSettings;
    } catch (err) {
        console.warn("[settings] Failed to load app settings:", err);
        return {};
    }
}

export function saveAppSettings(next: AppSettings) {
    try {
        window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    } catch (err) {
        console.warn("[settings] Failed to save app settings:", err);
    }
}

export function updateAppSettings(patch: Partial<AppSettings>) {
    const current = loadAppSettings();
    const next: AppSettings = {
        ...current,
        ...patch,
    };
    saveAppSettings(next);
}

// ---------- COUNTDOWN ----------

export function loadCountdownSettings(): CountdownSettings {
    const all = loadAppSettings();
    const c = (all.countdown ?? {}) as Partial<CountdownSettings>;

    const minutesRaw = c.minutes;
    const secondsRaw = c.seconds;

    const m =
        typeof minutesRaw === "number" && Number.isFinite(minutesRaw) && minutesRaw >= 0
            ? Math.floor(minutesRaw)
            : 0;

    const s =
        typeof secondsRaw === "number" &&
        Number.isFinite(secondsRaw) &&
        secondsRaw >= 0 &&
        secondsRaw < 60
            ? Math.floor(secondsRaw)
            : 0;

    return { minutes: m, seconds: s };
}

export function saveCountdownSettings(minutes: number, seconds: number) {
    const m = Math.max(0, Math.floor(minutes));
    const s = Math.min(59, Math.max(0, Math.floor(seconds)));

    updateAppSettings({
        countdown: { minutes: m, seconds: s },
    });
}

// ---------- OSC ----------

const DEFAULT_OSC: OscSettings = {
    localAddress: "0.0.0.0",
    localPort: 9000,
    remoteAddress: "127.0.0.1",
    remotePort: 9001,
    outEnabled: false,
    outAddress: "/timer/text",
};

export function loadOscSettings(): OscSettings {
    const all = loadAppSettings();
    const raw = all.osc;

    if (!raw) {
        return DEFAULT_OSC;
    }

    const o = raw as Partial<OscSettings>;

    const localPort =
        typeof o.localPort === "number" && Number.isFinite(o.localPort)
            ? o.localPort
            : DEFAULT_OSC.localPort;

    const remotePort =
        typeof o.remotePort === "number" && Number.isFinite(o.remotePort)
            ? o.remotePort
            : DEFAULT_OSC.remotePort;

    return {
        localAddress:
            typeof o.localAddress === "string" && o.localAddress.length > 0
                ? o.localAddress
                : DEFAULT_OSC.localAddress,
        localPort,
        remoteAddress:
            typeof o.remoteAddress === "string" && o.remoteAddress.length > 0
                ? o.remoteAddress
                : DEFAULT_OSC.remoteAddress,
        remotePort,
        outEnabled:
            typeof o.outEnabled === "boolean" ? o.outEnabled : DEFAULT_OSC.outEnabled,
        outAddress:
            typeof o.outAddress === "string" && o.outAddress.length > 0
                ? o.outAddress
                : DEFAULT_OSC.outAddress,
    };
}

export function saveOscSettings(next: OscSettings) {
    updateAppSettings({
        osc: next,
    });
}

// ---------- HTTP SERVER ----------

const DEFAULT_HTTP: HttpSettings = {
    enabled: false,
    port: 7010, // порт по умолчанию
};

export function loadHttpSettings(): HttpSettings {
    const all = loadAppSettings();
    const raw = all.http;

    if (!raw) {
        return DEFAULT_HTTP;
    }

    const h = raw as Partial<HttpSettings>;

    let port =
        typeof h.port === "number" && Number.isFinite(h.port)
            ? h.port
            : DEFAULT_HTTP.port;

    if (port < 1 || port > 65535) {
        port = DEFAULT_HTTP.port;
    }

    return {
        enabled:
            typeof h.enabled === "boolean" ? h.enabled : DEFAULT_HTTP.enabled,
        port,
    };
}

export function saveHttpSettings(next: HttpSettings) {
    let port = Number.isFinite(next.port) ? next.port : DEFAULT_HTTP.port;

    if (port < 1 || port > 65535) {
        port = DEFAULT_HTTP.port;
    }

    updateAppSettings({
        http: {
            enabled: !!next.enabled,
            port,
        },
    });
}

// ---------- DISPLAY ----------

const DEFAULT_DISPLAY: DisplaySettings = {
    designId: "circular",
    theme: "dark",
    accentColor: "#22d3ee",
    digitColor: "#f9fafb",
    pageTransparent: false,
    fontFamily: "Inter",
    size: "lg",
    label: "SHOW TIMER",
    showStatus: true,
};

export function loadDisplaySettings(): DisplaySettings {
    const all = loadAppSettings();
    const d = (all.display ?? {}) as Partial<DisplaySettings>;

    const designId: DisplaySettings["designId"] =
        d.designId === "classic" ||
        d.designId === "minimal" ||
        d.designId === "circular"
            ? d.designId
            : DEFAULT_DISPLAY.designId;

    const theme: DisplaySettings["theme"] =
        d.theme === "light" ? "light" : "dark";

    const accentColor =
        typeof d.accentColor === "string" && d.accentColor.length > 0
            ? d.accentColor
            : DEFAULT_DISPLAY.accentColor;

    const digitColor =
        typeof d.digitColor === "string" && d.digitColor.length > 0
            ? d.digitColor
            : DEFAULT_DISPLAY.digitColor;

    const pageTransparent = !!d.pageTransparent;

    const fontFamily =
        typeof d.fontFamily === "string" && d.fontFamily.length > 0
            ? d.fontFamily
            : DEFAULT_DISPLAY.fontFamily;

    const size: DisplaySettings["size"] =
        d.size === "sm" ||
        d.size === "md" ||
        d.size === "lg" ||
        d.size === "xl"
            ? d.size
            : DEFAULT_DISPLAY.size;

    const label =
        typeof d.label === "string" && d.label.length > 0
            ? d.label
            : DEFAULT_DISPLAY.label;

    const showStatus =
        typeof d.showStatus === "boolean"
            ? d.showStatus
            : DEFAULT_DISPLAY.showStatus;

    return {
        designId,
        theme,
        accentColor,
        digitColor,
        pageTransparent,
        fontFamily,
        size,
        label,
        showStatus,
    };
}

const DEFAULT_TIMER_MODE: TimerModeSetting = "countup";

export function loadTimerMode(): TimerModeSetting {
    const all = loadAppSettings();
    const m = all.timerMode;

    if (m === "countup" || m === "countdown" || m === "external") {
        return m;
    }
    return DEFAULT_TIMER_MODE;
}

export function saveTimerMode(mode: TimerModeSetting): void {
    updateAppSettings({ timerMode: mode });
}

export function saveDisplaySettings(next: DisplaySettings) {
    updateAppSettings({
        display: next,
    });
}
