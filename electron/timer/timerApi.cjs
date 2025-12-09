// electron/timer/timerApi.cjs

/**
 * TimerMode — режимы таймера из TimerEngine
 * @typedef {"countup" | "countdown" | "external"} TimerMode
 */

/**
 * Набор команд таймера, которыми
 * будут пользоваться:
 *  - OSC
 *  - UI (IPC)
 *  - внутренние триггеры
 *  - (в будущем) HTTP API
 *
 * @typedef {(
 *   { type: "start" } |
 *   { type: "startCountup" } |
 *   { type: "startCountdown", durationMs?: number | null } |
 *   { type: "stop" } |
 *   { type: "reset" } |
 *   { type: "setMode", mode: TimerMode, durationMs?: number | null } |
 *   { type: "setExternalValueMs", ms: number } |
 *   { type: "setCountdownDurationMs", ms: number } |
 *   { type: "setAccentColor", color: string } |
 *   { type: "setDigitsColor", color: string } |
 *   { type: "setTransparentBackground", value: boolean } |
 *   { type: "setTimerLabel", text: string } |
 *   { type: "setHttpEnabled", enabled: boolean }
 * )} TimerCommand
 */

/**
 * Источник команды — откуда она пришла:
 *  - "osc"     — по OSC
 *  - "ui"      — из UI (IPC)
 *  - "trigger" — из внутренних триггеров/скриптов
 *  - "http"    — из HTTP API (на будущее)
 *
 * @typedef {"osc" | "ui" | "trigger" | "http"} TimerCommandSource
 */

/**
 * Зависимости для создания TimerApi.
 *
 * @typedef {Object} TimerApiDeps
 * @property {Object} timerEngine                       // экземпляр TimerEngine
 * @property {() => void} startTicking
 * @property {() => void} stopTicking
 * @property {() => void} broadcastState
 * @property {(color: string) => void} setAccentColor
 * @property {(color: string) => void} setDigitsColor
 * @property {(value: boolean) => void} setTransparentBackground
 * @property {(text: string) => void} setTimerLabel
 * @property {(enabled: boolean) => void} setHttpEnabled
 */

/**
 * Упрощённое OSC-сообщение (то, что нам нужно для маппинга).
 *
 * @typedef {Object} OscMessage
 * @property {string} address
 * @property {Array<{ value: any }>} [args]
 */

/**
 * Фабрика Timer API — создаёт функции execute/oscToCommand
 * @param {TimerApiDeps} deps
 */
function createTimerApi(deps) {
    const {
        timerEngine,
        startTicking,
        stopTicking,
        broadcastState,
        setAccentColor,
        setDigitsColor,
        setTransparentBackground,
        setTimerLabel,
        setHttpEnabled,
    } = deps;

    /**
     * Единая точка выполнения команд
     * @param {TimerCommand} command
     * @param {TimerCommandSource} source
     */
    function execute(command, source) {
        if (!timerEngine) return;
 console.log("[TimerAPI] command from", source, command);
        switch (command.type) {
            case "start": {
                // "умный старт" в зависимости от текущего режима
                if (timerEngine.mode === "countdown") {
                    timerEngine.startCountdown(timerEngine.presetMs || 0);
                    startTicking();
                } else if (timerEngine.mode === "countup") {
                    timerEngine.startCountup();
                    startTicking();
                }
                // external — намеренно игнорируем
                break;
            }

            case "startCountup": {
                timerEngine.setPreset("countup", null);
                timerEngine.startCountup();
                startTicking();
                break;
            }

            case "startCountdown": {
                const fallback = timerEngine.presetMs || 0;
                const dur = typeof command.durationMs === "number"
                    ? command.durationMs
                    : fallback;

                // если ещё не в режиме countdown — установить пресет
                if (timerEngine.mode !== "countdown") {
                    timerEngine.setPreset("countdown", dur);
                }

                timerEngine.startCountdown(timerEngine.presetMs || dur);
                startTicking();
                break;
            }

            case "stop": {
                timerEngine.stop();
                stopTicking();
                break;
            }

            case "reset": {
                timerEngine.reset();
                break;
            }

            case "setMode": {
                // setPreset уже умеет работать для всех mode
                timerEngine.setPreset(command.mode, command.durationMs ?? null);
                break;
            }

            case "setExternalValueMs": {
                timerEngine.setExternalValue(command.ms);
                break;
            }

            case "setCountdownDurationMs": {
                timerEngine.setCountdownDuration(command.ms);
                break;
            }

            // ------- НОВЫЕ КОМАНДЫ ОФОРМЛЕНИЯ / HTTP -------

            case "setAccentColor": {
                setAccentColor(command.color);
                break;
            }

            case "setDigitsColor": {
                setDigitsColor(command.color);
                break;
            }

            case "setTransparentBackground": {
                setTransparentBackground(command.value);
                break;
            }

            case "setTimerLabel": {
                setTimerLabel(command.text);
                break;
            }

            case "setHttpEnabled": {
                setHttpEnabled(command.enabled);
                break;
            }
        }

        // всегда после команды обновляем всех слушателей
        broadcastState();
    }

    /**
     * Маппинг: входящий OSC → команда таймера
     * (повторяет текущую логику handleOSC, только без прямых действий)
     *
     * @param {OscMessage} msg
     * @returns {TimerCommand|null}
     */
    function oscToCommand(msg) {
        const addr = msg.address;
        const rawArg = msg.args && msg.args[0] ? msg.args[0].value : undefined;
        const numArg = rawArg != null ? Number(rawArg) : NaN;

        // helper: привести что угодно к boolean
        const toBool = (value) => {
            if (typeof value === "boolean") return value;
            if (typeof value === "number") return value !== 0;
            if (typeof value === "string") {
                const v = value.trim().toLowerCase();
                if (v === "1" || v === "true" || v === "yes" || v === "on") return true;
                if (v === "0" || v === "false" || v === "no" || v === "off") return false;
            }
            return false;
        };

        switch (addr) {
            case "/timer/start": {
                return { type: "start" };
            }

            case "/timer/stop": {
                return { type: "stop" };
            }

            case "/timer/reset": {
                return { type: "reset" };
            }

            case "/timer/mode/countup": {
                return { type: "setMode", mode: "countup", durationMs: null };
            }

            case "/timer/mode/countdown": {
                return {
                    type: "setMode",
                    mode: "countdown",
                    durationMs: timerEngine.presetMs || 0,
                };
            }

            case "/timer/setCountdown": {
                const sec = Number.isFinite(numArg) ? numArg : 0;
                return {
                    type: "setMode",
                    mode: "countdown",
                    durationMs: sec * 1000,
                };
            }

            case "/timer/mode/external": {
                return { type: "setMode", mode: "external", durationMs: null };
            }

            case "/timer/setExternal": {
                const sec = Number.isFinite(numArg) ? numArg : 0;
                return {
                    type: "setExternalValueMs",
                    ms: sec * 1000,
                };
            }

            case "/display/accentColor": {
                const color = rawArg != null ? String(rawArg) : "#00e0ff";
                return { type: "setAccentColor", color };
            }

            case "/display/digitsColor": {
                const color = rawArg != null ? String(rawArg) : "#e5f9ff";
                return { type: "setDigitsColor", color };
            }

            case "/display/transparent": {
                const value = toBool(rawArg);
                return { type: "setTransparentBackground", value };
            }

            case "/display/label": {
                const text = rawArg != null ? String(rawArg) : "";
                return { type: "setTimerLabel", text };
            }

            case "/http/enabled": {
                const enabled = toBool(rawArg);
                return { type: "setHttpEnabled", enabled };
            }

            default:
                return null;
        }
    }

    return {
        execute,
        oscToCommand,
    };
}

module.exports = {
    createTimerApi,
};
