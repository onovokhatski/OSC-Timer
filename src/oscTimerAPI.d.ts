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

    interface OscTimerAPI {
        onTick: (cb: (state: TimerState) => void) => void;
        startCountup: () => void;
        startCountdown: (durationMs: number) => void;
        stop: () => void;
        reset: () => void;
        setExternalValue: (ms: number) => void;
    }

    interface Window {
        oscTimerAPI: OscTimerAPI;
    }
}
