// src/oscTimerAPI.d.ts
export {};

declare const __DEV__: boolean;

declare global {
    type TimerMode = 'countup' | 'countdown' | 'external';

    interface TimerState {
        mode: TimerMode;
        running: boolean;
        valueMs: number;
        durationMs: number | null;
    }

    type DisplayDesignId = 'classic' | 'minimal' | 'circular' | string;
    type DisplayTheme = 'dark' | 'light';
    type DisplaySize = 'sm' | 'md' | 'lg' | 'xl';

    interface DisplayConfigPartial {
        designId?: DisplayDesignId;
        theme?: DisplayTheme;
        accentColor?: string;
        size?: DisplaySize;
        label?: string;
        showStatus?: boolean;
        pageTransparent?: boolean;
        digitColor?: string;
    }

    interface OscTimerAPI {
        onTick: (cb: (state: TimerState) => void) => void;
        startCountup: () => void;
        startCountdown: (durationMs: number) => void;
        stop: () => void;
        reset: () => void;
        setExternalValue: (ms: number) => void;
        setDisplayConfig: (partialConfig: DisplayConfigPartial) => void;
        setPreset(payload: {
            mode: 'countup' | 'countdown' | 'external';
            durationMs: number | null;
        }): void;

        setCountdownDuration: (durationMs: number) => void;
        setOscConfig(payload: {
            localAddress?: string;
            localPort?: number;
            remoteAddress?: string;
            remotePort?: number;
        }): void;

        onOscConfig(cb: (cfg: {
            localAddress: string;
            localPort: number;
            remoteAddress: string;
            remotePort: number;
        }) => void): void;

        onOscLog(cb: (log: Array<{
            ts: number;
            from: string;
            address: string;
            args: any[];
        }>) => void): void;

        clearOscLog(): void;

        setHttpConfig: (config: { enabled: boolean; port: number }) => void;
        onHttpConfig: (cb: (config: { enabled: boolean; port: number }) => void) => void;
    }

    interface DisplayConfigPartial {
        designId?: DisplayDesignId;
        theme?: DisplayTheme;
        accentColor?: string;
        size?: DisplaySize;
        label?: string;
        showStatus?: boolean;
        pageTransparent?: boolean;
        digitColor?: string;
        fontFamily?: string;
    }

    interface Window {
        oscTimerAPI: OscTimerAPI;
    }
}
