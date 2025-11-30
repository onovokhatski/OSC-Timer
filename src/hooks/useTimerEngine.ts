import { useEffect, useMemo, useState } from "react";

// формат времени — общее правило проекта
function formatTime(ms: number): string {
    const totalSec = Math.floor(ms / 1000);
    const hours = Math.floor(totalSec / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    const pad = (n: number) => n.toString().padStart(2, "0");

    if (hours > 0) return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    return `${pad(minutes)}:${pad(seconds)}`;
}

const computeCountdownMs = (m: number, s: number) => (m * 60 + s) * 1000;

export function useTimerEngine() {
    const [valueMs, setValueMs] = useState(0);
    const [mode, setMode] = useState<TimerMode>("countup");
    const [running, setRunning] = useState(false);

    const [countdownMinutes, setCountdownMinutes] = useState<number>(5);
    const [countdownSeconds, setCountdownSeconds] = useState<number>(0);

    const initialCountdownMs = useMemo(
        () => computeCountdownMs(countdownMinutes, countdownSeconds),
        [countdownMinutes, countdownSeconds]
    );

    const timeString = useMemo(() => formatTime(valueMs), [valueMs]);

    // subscribe to engine ticks
    useEffect(() => {
        if (!window.oscTimerAPI) return;

        window.oscTimerAPI.onTick((state: TimerState) => {
            setValueMs(state.valueMs);
            setRunning(state.running);
            setMode(state.mode);
        });
    }, []);

    const start = () => {
        if (!window.oscTimerAPI) return;

        if (mode === "countup") {
            window.oscTimerAPI.startCountup();
        } else if (mode === "countdown") {
            window.oscTimerAPI.startCountdown(initialCountdownMs);
        }
        // external управляется входящими OSC значениями
    };

    const stop = () => window.oscTimerAPI?.stop();
    const reset = () => window.oscTimerAPI?.reset();

    const changeMode = (nextMode: TimerMode) => {
        if (!window.oscTimerAPI) return;

        setMode(nextMode);

        if (nextMode === "countup") {
            window.oscTimerAPI.setPreset({ mode: "countup", durationMs: null });
            return;
        }

        if (nextMode === "countdown") {
            window.oscTimerAPI.setPreset({
                mode: "countdown",
                durationMs: initialCountdownMs,
            });
            return;
        }

        window.oscTimerAPI.setPreset({ mode: "external", durationMs: null });
    };

    const changeCountdownMinutes = (nextMinutes: number) => {
        setCountdownMinutes(nextMinutes);

        if (!running && mode === "countdown") {
            const ms = computeCountdownMs(nextMinutes, countdownSeconds);
            window.oscTimerAPI?.setPreset({ mode: "countdown", durationMs: ms });
        }
    };

    const changeCountdownSeconds = (nextSeconds: number) => {
        setCountdownSeconds(nextSeconds);

        if (!running && mode === "countdown") {
            const ms = computeCountdownMs(countdownMinutes, nextSeconds);
            window.oscTimerAPI?.setPreset({ mode: "countdown", durationMs: ms });
        }
    };

    return {
        // state
        valueMs,
        timeString,
        mode,
        running,

        countdownMinutes,
        countdownSeconds,
        initialCountdownMs,

        // actions
        start,
        stop,
        reset,
        changeMode,
        changeCountdownMinutes,
        changeCountdownSeconds,
    };
}
