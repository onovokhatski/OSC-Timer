// // src/hooks/useHttpConfig.ts
// import { useEffect, useState } from "react";
//
// export type HttpCfg = {
//     enabled: boolean;
//     port: number;
//     host?: string; // опционально, если main его шлёт
// };
//
// const HTTP_STORAGE_KEY = "osc-timer:http-config:v1";
//
// const DEFAULT_HTTP_CFG: HttpCfg = {
//     enabled: false,
//     port: 4173,
//     host: "0.0.0.0",
// };
//
// function isRecord(value: unknown): value is Record<string, unknown> {
//     return typeof value === "object" && value !== null;
// }
//
// function loadInitialHttpCfg(): HttpCfg {
//     try {
//         const raw = window.localStorage.getItem(HTTP_STORAGE_KEY);
//         if (!raw) return DEFAULT_HTTP_CFG;
//
//         const parsed = JSON.parse(raw) as Partial<HttpCfg>;
//
//         return {
//             enabled:
//                 typeof parsed.enabled === "boolean"
//                     ? parsed.enabled
//                     : DEFAULT_HTTP_CFG.enabled,
//             port:
//                 typeof parsed.port === "number"
//                     ? parsed.port
//                     : DEFAULT_HTTP_CFG.port,
//             host:
//                 typeof parsed.host === "string"
//                     ? parsed.host
//                     : DEFAULT_HTTP_CFG.host,
//         };
//     } catch (err) {
//         console.warn("[httpConfig] Failed to load from localStorage:", err);
//         return DEFAULT_HTTP_CFG;
//     }
// }
//
// function saveHttpCfg(cfg: HttpCfg) {
//     try {
//         window.localStorage.setItem(HTTP_STORAGE_KEY, JSON.stringify(cfg));
//     } catch (err) {
//         console.warn("[httpConfig] Failed to save to localStorage:", err);
//     }
// }
//
// export function useHttpConfig() {
//     const [cfg, setCfg] = useState<HttpCfg>(() => loadInitialHttpCfg());
//
//     // Подписка на конфиг из main (через preload → onHttpConfig)
//     useEffect(() => {
//         if (!window.oscTimerAPI?.onHttpConfig) return;
//
//         window.oscTimerAPI.onHttpConfig((serverCfg: unknown) => {
//             if (!isRecord(serverCfg)) return;
//
//             setCfg((prev) => {
//                 const merged: HttpCfg = {
//                     enabled:
//                         typeof serverCfg.enabled === "boolean"
//                             ? (serverCfg.enabled as boolean)
//                             : prev.enabled,
//                     port:
//                         typeof serverCfg.port === "number"
//                             ? (serverCfg.port as number)
//                             : prev.port,
//                     host:
//                         typeof serverCfg.host === "string"
//                             ? (serverCfg.host as string)
//                             : prev.host,
//                 };
//
//                 saveHttpCfg(merged);
//                 return merged;
//             });
//         });
//     }, []);
//
//     function apply() {
//         const payload: HttpCfg = {
//             enabled: cfg.enabled,
//             port: cfg.port,
//             host: cfg.host ?? "0.0.0.0",
//         };
//
//         saveHttpCfg(payload);
//         window.oscTimerAPI?.setHttpConfig?.(payload);
//     }
//
//     return {
//         cfg,
//         setCfg,
//         apply,
//     };
// }

// src/hooks/useHttpConfig.ts
import { useEffect, useState } from "react";
import {
    loadHttpSettings,
    saveHttpSettings,
    type HttpSettings,
} from "../settings/storage";

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

export function useHttpConfig() {
    const [enabled, setEnabled] = useState<boolean>(() => {
        const init = loadHttpSettings();
        return init.enabled;
    });

    const [port, setPort] = useState<number>(() => {
        const init = loadHttpSettings();
        return init.port;
    });

    // Подписка на конфиг HTTP-сервера из main (ipc → preload → onHttpConfig)
    useEffect(() => {
        if (!window.oscTimerAPI?.onHttpConfig) return;

        window.oscTimerAPI.onHttpConfig((cfg: unknown) => {
            if (!isRecord(cfg)) return;

            setEnabled((prev) => {
                const nextEnabled =
                    typeof cfg.enabled === "boolean" ? cfg.enabled : prev;
                // сохранение вместе с текущим port
                saveHttpSettings({ enabled: nextEnabled, port });
                return nextEnabled;
            });

            setPort((prev) => {
                const nextPort =
                    typeof cfg.port === "number" && Number.isFinite(cfg.port)
                        ? cfg.port
                        : prev;
                saveHttpSettings({ enabled, port: nextPort });
                return nextPort;
            });
        });
    }, [enabled, port]);

    // применяем настройки: сохраняем и отправляем в main
    function apply() {
        const safePort =
            port > 0 && port <= 65535 ? Math.floor(port) : 7010; // тот же дефолт

        const payload: HttpSettings = {
            enabled,
            port: safePort,
        };

        saveHttpSettings(payload);
        window.oscTimerAPI?.setHttpConfig?.(payload);
    }

    return {
        enabled,
        port,
        setEnabled,
        setPort,
        apply,
    };
}
