// src/oscTimerAPI.d.ts
export {};

declare global {
    type TimerMode = 'countup' | 'countdown' | 'external';

    interface TimerState {
        mode: TimerMode;
        running: boolean;
        valueMs: number;
        durationMs: number | null;
    }

    type DisplayDesignId = 'classic' | 'minimal' | string;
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
    }

    interface Window {
        oscTimerAPI: OscTimerAPI;
    }
}
