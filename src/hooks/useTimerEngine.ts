// import { useEffect, useMemo, useState } from "react";
//
// // формат времени — общее правило проекта
// function formatTime(ms: number): string {
//     const totalSec = Math.floor(ms / 1000);
//     const hours = Math.floor(totalSec / 3600);
//     const minutes = Math.floor((totalSec % 3600) / 60);
//     const seconds = totalSec % 60;
//
//     const pad = (n: number) => n.toString().padStart(2, "0");
//
//     if (hours > 0) return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
//     return `${pad(minutes)}:${pad(seconds)}`;
// }
//
// const computeCountdownMs = (m: number, s: number) => (m * 60 + s) * 1000;
//
// export function useTimerEngine() {
//     const [valueMs, setValueMs] = useState(0);
//     const [mode, setMode] = useState<TimerMode>("countup");
//     const [running, setRunning] = useState(false);
//
//     const [countdownMinutes, setCountdownMinutes] = useState<number>(5);
//     const [countdownSeconds, setCountdownSeconds] = useState<number>(0);
//
//     const initialCountdownMs = useMemo(
//         () => computeCountdownMs(countdownMinutes, countdownSeconds),
//         [countdownMinutes, countdownSeconds]
//     );
//
//     const timeString = useMemo(() => formatTime(valueMs), [valueMs]);
//
//     // subscribe to engine ticks
//     useEffect(() => {
//         if (!window.oscTimerAPI) return;
//
//         window.oscTimerAPI.onTick((state: TimerState) => {
//             setValueMs(state.valueMs);
//             setRunning(state.running);
//             setMode(state.mode);
//         });
//     }, []);
//
//     const start = () => {
//         if (!window.oscTimerAPI) return;
//
//         if (mode === "countup") {
//             window.oscTimerAPI.startCountup();
//         } else if (mode === "countdown") {
//             window.oscTimerAPI.startCountdown(initialCountdownMs);
//         }
//         // external управляется входящими OSC значениями
//     };
//
//     const stop = () => window.oscTimerAPI?.stop();
//     const reset = () => window.oscTimerAPI?.reset();
//
//     const changeMode = (nextMode: TimerMode) => {
//         if (!window.oscTimerAPI) return;
//
//         setMode(nextMode);
//
//         if (nextMode === "countup") {
//             window.oscTimerAPI.setPreset({ mode: "countup", durationMs: null });
//             return;
//         }
//
//         if (nextMode === "countdown") {
//             window.oscTimerAPI.setPreset({
//                 mode: "countdown",
//                 durationMs: initialCountdownMs,
//             });
//             return;
//         }
//
//         window.oscTimerAPI.setPreset({ mode: "external", durationMs: null });
//     };
//
//     const changeCountdownMinutes = (nextMinutes: number) => {
//         setCountdownMinutes(nextMinutes);
//
//         if (!running && mode === "countdown") {
//             const ms = computeCountdownMs(nextMinutes, countdownSeconds);
//             window.oscTimerAPI?.setPreset({ mode: "countdown", durationMs: ms });
//         }
//     };
//
//     const changeCountdownSeconds = (nextSeconds: number) => {
//         setCountdownSeconds(nextSeconds);
//
//         if (!running && mode === "countdown") {
//             const ms = computeCountdownMs(countdownMinutes, nextSeconds);
//             window.oscTimerAPI?.setPreset({ mode: "countdown", durationMs: ms });
//         }
//     };
//
//     return {
//         // state
//         valueMs,
//         timeString,
//         mode,
//         running,
//
//         countdownMinutes,
//         countdownSeconds,
//         initialCountdownMs,
//
//         // actions
//         start,
//         stop,
//         reset,
//         changeMode,
//         changeCountdownMinutes,
//         changeCountdownSeconds,
//     };
// }

// src/hooks/useTimerEngine.ts
import { useEffect, useState } from "react";
import {
    loadCountdownSettings,
    saveCountdownSettings,
    loadTimerMode,
    saveTimerMode
} from "../settings/storage";


type TimerMode = "countup" | "countdown" | "external";

interface TimerState {
    mode: TimerMode;
    running: boolean;
    valueMs: number;
    durationMs: number | null;
}

// формат времени: часы показываем только если > 0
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

export function useTimerEngine() {
    // const [mode, setMode] = useState<TimerMode>("countup");
    const [running, setRunning] = useState(false);
    const [timeString, setTimeString] = useState("00:00");
    const [mode, setMode] = useState<TimerMode>(() => loadTimerMode());

    // загружаем стартовый пресет countdown из общего стораджа
    const initialCountdown = loadCountdownSettings();
    const [countdownMinutes, setCountdownMinutes] = useState<number>(
        initialCountdown.minutes,
    );
    const [countdownSeconds, setCountdownSeconds] = useState<number>(
        initialCountdown.seconds,
    );

    // при старте приложения — один раз сообщаем движку сохранённый режим и пресет
    useEffect(() => {
        if (!window.oscTimerAPI?.setPreset) return;

        const storedMode = loadTimerMode();

        if (storedMode === "countdown") {
            const totalMs = (countdownMinutes * 60 + countdownSeconds) * 1000;
            window.oscTimerAPI.setPreset({
                mode: "countdown",
                durationMs: totalMs,
            });
        } else if (storedMode === "countup") {
            window.oscTimerAPI.setPreset({
                mode: "countup",
                durationMs: null,
            });
        } else {
            // external
            window.oscTimerAPI.setPreset({
                mode: "external",
                durationMs: null,
            });
        }
    }, []);

    // подписка на тики от движка (через preload → ipcRenderer.on('timer:tick'))
    useEffect(() => {
        if (!window.oscTimerAPI?.onTick) return;

        window.oscTimerAPI.onTick((state: TimerState) => {
            setMode(state.mode);
            setRunning(state.running);
            setTimeString(formatTime(state.valueMs));
        });
    }, []);

    // хелпер: синхронизация countdown-пресета с движком + сохранение в settings
    function syncCountdownPreset(minutes: number, seconds: number) {
        const safeMinutes = Math.max(0, Math.floor(minutes));
        const safeSeconds = Math.min(59, Math.max(0, Math.floor(seconds)));

        // сохраняем в общий объект настроек
        saveCountdownSettings(safeMinutes, safeSeconds);

        const totalMs = (safeMinutes * 60 + safeSeconds) * 1000;

        // если таймер запущен и в режиме countdown, используем setCountdownDuration
        // чтобы не останавливать таймер
        if (running && mode === "countdown" && window.oscTimerAPI?.setCountdownDuration) {
            window.oscTimerAPI.setCountdownDuration(totalMs);
        } else if (window.oscTimerAPI?.setPreset) {
            // в остальных случаях используем обычный setPreset
            window.oscTimerAPI.setPreset({
                mode: "countdown",
                durationMs: totalMs,
            });
        }
    }


    // --- публичные методы, которыми пользуется UI ---

    function start() {
        if (!window.oscTimerAPI) return;

        if (mode === "countdown") {
            const totalMs = (countdownMinutes * 60 + countdownSeconds) * 1000;
            // на всякий случай ещё раз синхронизируем пресет и стартуем
            if (window.oscTimerAPI.setPreset) {
                window.oscTimerAPI.setPreset({
                    mode: "countdown",
                    durationMs: totalMs,
                });
            }
            window.oscTimerAPI.startCountdown?.(totalMs);
        } else if (mode === "countup") {
            window.oscTimerAPI.startCountup?.();
        } else {
            // external — старт ничего не делает, значение приходит извне
        }
    }

    function stop() {
        window.oscTimerAPI?.stop?.();
    }

    function reset() {
        window.oscTimerAPI?.reset?.();
    }

    function changeMode(nextMode: TimerMode) {
        setMode(nextMode);
        saveTimerMode(nextMode);

        if (!window.oscTimerAPI?.setPreset) return;

        if (nextMode === "countdown") {
            const totalMs = (countdownMinutes * 60 + countdownSeconds) * 1000;
            // при переключении в countdown сразу пробрасываем актуальный пресет
            window.oscTimerAPI.setPreset({
                mode: "countdown",
                durationMs: totalMs,
            });
        } else if (nextMode === "countup") {
            window.oscTimerAPI.setPreset({
                mode: "countup",
                durationMs: null,
            });
        } else {
            // external
            window.oscTimerAPI.setPreset({
                mode: "external",
                durationMs: null,
            });
        }
    }

    function changeCountdownMinutes(nextRaw: number) {
        setCountdownMinutes(() => {
            const safe = Math.max(0, Math.floor(nextRaw));
            syncCountdownPreset(safe, countdownSeconds);
            return safe;
        });
    }

    function changeCountdownSeconds(nextRaw: number) {
        setCountdownSeconds(() => {
            const safe = Math.min(59, Math.max(0, Math.floor(nextRaw)));
            syncCountdownPreset(countdownMinutes, safe);
            return safe;
        });
    }

    return {
        timeString,
        mode,
        running,
        countdownMinutes,
        countdownSeconds,
        start,
        stop,
        reset,
        changeMode,
        changeCountdownMinutes,
        changeCountdownSeconds,
    };
}
