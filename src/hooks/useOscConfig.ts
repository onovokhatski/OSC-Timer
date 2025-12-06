// import { useEffect, useState } from "react";
//
// export type OscCfg = {
//     localAddress: string;
//     localPort: number;
//     remoteAddress: string;
//     remotePort: number;
//     outEnabled: boolean;
//     outAddress: string;
// };
//
// const OSC_STORAGE_KEY = "osc-timer:osc-config:v1";
//
// const DEFAULT_OSC_CFG: OscCfg = {
//     localAddress: "0.0.0.0",
//     localPort: 9000,
//     remoteAddress: "127.0.0.1",
//     remotePort: 9001,
//     outEnabled: false,
//     outAddress: "/timer/text",
// };
//
// function loadInitialOscCfg(): OscCfg {
//     try {
//         const raw = window.localStorage.getItem(OSC_STORAGE_KEY);
//         if (!raw) return DEFAULT_OSC_CFG;
//
//         const parsed = JSON.parse(raw) as Partial<OscCfg>;
//
//         return {
//             localAddress: parsed.localAddress ?? DEFAULT_OSC_CFG.localAddress,
//             localPort:
//                 typeof parsed.localPort === "number"
//                     ? parsed.localPort
//                     : DEFAULT_OSC_CFG.localPort,
//             remoteAddress: parsed.remoteAddress ?? DEFAULT_OSC_CFG.remoteAddress,
//             remotePort:
//                 typeof parsed.remotePort === "number"
//                     ? parsed.remotePort
//                     : DEFAULT_OSC_CFG.remotePort,
//             outEnabled:
//                 typeof parsed.outEnabled === "boolean"
//                     ? parsed.outEnabled
//                     : DEFAULT_OSC_CFG.outEnabled,
//             outAddress: parsed.outAddress ?? DEFAULT_OSC_CFG.outAddress,
//         };
//     } catch (err) {
//         console.warn("[oscSettings] Failed to load from localStorage:", err);
//         return DEFAULT_OSC_CFG;
//     }
// }
//
// function saveOscCfg(cfg: OscCfg) {
//     try {
//         window.localStorage.setItem(OSC_STORAGE_KEY, JSON.stringify(cfg));
//     } catch (err) {
//         console.warn("[oscSettings] Failed to save to localStorage:", err);
//     }
// }
//
// function isRecord(value: unknown): value is Record<string, unknown> {
//     return typeof value === "object" && value !== null;
// }
//
// function hasOutFields(
//     obj: unknown,
// ): obj is { outEnabled?: boolean; outAddress?: string } {
//     return isRecord(obj);
// }
//
// export function useOscConfig() {
//     const [cfg, setCfg] = useState<OscCfg>(() => loadInitialOscCfg());
//     const [listenAll, setListenAll] = useState<boolean>(
//         () => cfg.localAddress === "0.0.0.0",
//     );
//
//     // Подписка на конфиг из main (ipc → preload → onOscConfig)
//     useEffect(() => {
//         if (!window.oscTimerAPI?.onOscConfig) return;
//
//         window.oscTimerAPI.onOscConfig((serverCfg: unknown) => {
//             if (!isRecord(serverCfg)) return;
//
//             setCfg((prev) => {
//                 const merged: OscCfg = {
//                     localAddress:
//                         typeof serverCfg.localAddress === "string"
//                             ? (serverCfg.localAddress as string)
//                             : prev.localAddress,
//                     localPort:
//                         typeof serverCfg.localPort === "number"
//                             ? (serverCfg.localPort as number)
//                             : prev.localPort,
//                     remoteAddress:
//                         typeof serverCfg.remoteAddress === "string"
//                             ? (serverCfg.remoteAddress as string)
//                             : prev.remoteAddress,
//                     remotePort:
//                         typeof serverCfg.remotePort === "number"
//                             ? (serverCfg.remotePort as number)
//                             : prev.remotePort,
//                     outEnabled: prev.outEnabled,
//                     outAddress: prev.outAddress,
//                 };
//
//                 if (hasOutFields(serverCfg)) {
//                     if (typeof serverCfg.outEnabled === "boolean") {
//                         merged.outEnabled = serverCfg.outEnabled;
//                     }
//                     if (typeof serverCfg.outAddress === "string") {
//                         merged.outAddress = serverCfg.outAddress;
//                     }
//                 }
//
//                 setListenAll(merged.localAddress === "0.0.0.0");
//                 saveOscCfg(merged);
//                 return merged;
//             });
//         });
//     }, []);
//
//     function apply() {
//         const payload: OscCfg = {
//             ...cfg,
//             localAddress: listenAll ? "0.0.0.0" : cfg.localAddress,
//         };
//
//         saveOscCfg(payload);
//         window.oscTimerAPI?.setOscConfig?.(payload);
//     }
//
//     return {
//         cfg,
//         setCfg,
//         listenAll,
//         setListenAll,
//         apply,
//     };
// }

// src/hooks/useOscConfig.ts
import { useEffect, useState } from "react";
import {
    loadOscSettings,
    saveOscSettings,
    type OscSettings,
} from "../settings/storage";

export type OscCfg = OscSettings;

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function hasOutFields(
    obj: unknown,
): obj is { outEnabled?: boolean; outAddress?: string } {
    return isRecord(obj);
}

export function useOscConfig() {
    const [cfg, setCfg] = useState<OscCfg>(() => loadOscSettings());
    const [listenAll, setListenAll] = useState<boolean>(
        () => cfg.localAddress === "0.0.0.0",
    );

    // Подписка на конфиг из main (ipc → preload → onOscConfig)
    useEffect(() => {
        if (!window.oscTimerAPI?.onOscConfig) return;

        window.oscTimerAPI.onOscConfig((serverCfg: unknown) => {
            if (!isRecord(serverCfg)) return;

            setCfg((prev) => {
                const merged: OscCfg = {
                    localAddress:
                        typeof serverCfg.localAddress === "string"
                            ? (serverCfg.localAddress as string)
                            : prev.localAddress,
                    localPort:
                        typeof serverCfg.localPort === "number"
                            ? (serverCfg.localPort as number)
                            : prev.localPort,
                    remoteAddress:
                        typeof serverCfg.remoteAddress === "string"
                            ? (serverCfg.remoteAddress as string)
                            : prev.remoteAddress,
                    remotePort:
                        typeof serverCfg.remotePort === "number"
                            ? (serverCfg.remotePort as number)
                            : prev.remotePort,
                    outEnabled: prev.outEnabled,
                    outAddress: prev.outAddress,
                };

                if (hasOutFields(serverCfg)) {
                    if (typeof serverCfg.outEnabled === "boolean") {
                        merged.outEnabled = serverCfg.outEnabled;
                    }
                    if (typeof serverCfg.outAddress === "string") {
                        merged.outAddress = serverCfg.outAddress;
                    }
                }

                setListenAll(merged.localAddress === "0.0.0.0");
                saveOscSettings(merged);
                return merged;
            });
        });
    }, []);

    function apply() {
        const payload: OscCfg = {
            ...cfg,
            localAddress: listenAll ? "0.0.0.0" : cfg.localAddress,
        };

        saveOscSettings(payload);
        window.oscTimerAPI?.setOscConfig?.(payload);
    }

    return {
        cfg,
        setCfg,
        listenAll,
        setListenAll,
        apply,
    };
}
