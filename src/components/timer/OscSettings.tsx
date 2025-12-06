// import { useEffect, useState } from "react";
// import { Button } from "../ui/Button";
// import { Input } from "../ui/Input";
// import { Toggle } from "../ui/Toggle";
//
// type OscCfg = {
//     localAddress: string;
//     localPort: number;
//     remoteAddress: string;
//     remotePort: number;
//     outEnabled: boolean;
//     outAddress: string;
// };
//
// export function OscSettings() {
//     const [cfg, setCfg] = useState<OscCfg>({
//         localAddress: "0.0.0.0",
//         localPort: 9000,
//         remoteAddress: "127.0.0.1",
//         remotePort: 9001,
//         outEnabled: false,
//         outAddress: "/timer/text",
//     });
//
//     const [listenAll, setListenAll] = useState(true);
//
//     function hasOutFields(obj: unknown): obj is { outEnabled?: boolean; outAddress?: string } {
//         return typeof obj === "object" && obj !== null;
//     }
//     useEffect(() => {
//         window.oscTimerAPI.onOscConfig((serverCfg) => {
//             setCfg((prev) => {
//                 const outEnabled =
//                     hasOutFields(serverCfg) && typeof serverCfg.outEnabled === "boolean"
//                         ? serverCfg.outEnabled
//                         : prev.outEnabled;
//
//                 const outAddress =
//                     hasOutFields(serverCfg) && typeof serverCfg.outAddress === "string"
//                         ? serverCfg.outAddress
//                         : prev.outAddress;
//
//                 return {
//                     ...prev,
//                     ...serverCfg,
//                     outEnabled,
//                     outAddress,
//                 };
//             });
//
//             setListenAll(serverCfg.localAddress === "0.0.0.0");
//         });
//     }, []);
//
//     function apply() {
//         const payload = {
//             ...cfg,
//             localAddress: listenAll ? "0.0.0.0" : cfg.localAddress,
//         };
//         window.oscTimerAPI.setOscConfig(payload);
//     }
//
//     return (
//         <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-4 space-y-3">
//             <div className="text-sm uppercase tracking-widest text-slate-300">
//                 OSC Settings
//             </div>
//
//             {/* Listen all toggle */}
//             <label className="flex items-center gap-3 text-slate-200 text-sm">
//                 <Toggle
//                     checked={listenAll}
//                     onChange={setListenAll}
//                 />
//                 <span>Listen all (0.0.0.0)</span>
//             </label>
//
//             {/* Address/Port grid */}
//             <div className="grid grid-cols-2 gap-3">
//                 <Input
//                     charWidth={16}
//                     label="Local Address"
//                     value={cfg.localAddress}
//                     disabled={listenAll}
//                     onChange={(e) => setCfg({ ...cfg, localAddress: e.target.value })}
//                 />
//
//                 <Input
//                     charWidth={11}
//                     label="Local Port"
//                     type="number"
//                     value={cfg.localPort}
//                     onChange={(e) => setCfg({ ...cfg, localPort: Number(e.target.value) })}
//                 />
//
//                 <Input
//                     charWidth={16}
//                     label="Remote Address"
//                     value={cfg.remoteAddress}
//                     onChange={(e) => setCfg({ ...cfg, remoteAddress: e.target.value })}
//                 />
//
//                 <Input
//                     charWidth={11}
//                     label="Remote Port"
//                     type="number"
//                     value={cfg.remotePort}
//                     onChange={(e) => setCfg({ ...cfg, remotePort: Number(e.target.value) })}
//                 />
//             </div>
//
//             {/* OSC Out (custom text) */}
//             <div className="mt-3 rounded-lg border border-slate-700/60 p-3 space-y-3">
//                 <div className="text-xs uppercase tracking-widest text-slate-200">
//                     OSC Out (Text Time)
//                 </div>
//
//                 <label className="flex items-center gap-3 text-slate-200 text-sm">
//                     <Toggle
//                         checked={cfg.outEnabled}
//                         onChange={(checked) => setCfg({ ...cfg, outEnabled: checked })}
//                     />
//                     <span>Send time as text</span>
//                 </label>
//
//                 <Input
//                     label="Outgoing Address"
//                     value={cfg.outAddress}
//                     disabled={!cfg.outEnabled}
//                     onChange={(e) => setCfg({ ...cfg, outAddress: e.target.value })}
//                     hint="Format: (HH:)MM:SS as a single string argument"
//                 />
//             </div>
//
//             <Button
//                 variant="secondary"
//                 fullWidth
//                 onClick={apply}
//                 className="mt-2"
//             >
//                 Apply / Restart OSC
//             </Button>
//         </div>
//     );
// }

// src/components/timer/OscSettings.tsx
import { Input } from "../ui/Input";
import { Toggle } from "../ui/Toggle";
import { Button } from "../ui/Button";
import { useOscConfig } from "../../hooks/useOscConfig";

export function OscSettings() {
    const { cfg, setCfg, listenAll, setListenAll, apply } = useOscConfig();

    return (
        <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-4 space-y-3">
            <div className="text-sm uppercase tracking-widest text-slate-300">
                OSC Settings
            </div>

            {/* Listen all toggle */}
            <label className="flex items-center gap-3 text-slate-200 text-sm">
                <Toggle
                    checked={listenAll}
                    onChange={setListenAll}
                />
                <span>Listen all (0.0.0.0)</span>
            </label>

            {/* Address/Port grid */}
            <div className="grid grid-cols-2 gap-3">
                <Input
                    charWidth={18}
                    label="Local Address"
                    value={cfg.localAddress}
                    disabled={listenAll}
                    onChange={(e) =>
                        setCfg({
                            ...cfg,
                            localAddress: e.target.value,
                        })
                    }
                />

                <Input
                    charWidth={18}
                    label="Local Port"
                    type="number"
                    value={cfg.localPort}
                    onChange={(e) =>
                        setCfg({
                            ...cfg,
                            localPort: Number(e.target.value) || 0,
                        })
                    }
                />

                <Input
                    charWidth={18}
                    label="Remote Address"
                    value={cfg.remoteAddress}
                    onChange={(e) =>
                        setCfg({
                            ...cfg,
                            remoteAddress: e.target.value,
                        })
                    }
                />

                <Input
                    charWidth={18}
                    label="Remote Port"
                    type="number"
                    value={cfg.remotePort}
                    onChange={(e) =>
                        setCfg({
                            ...cfg,
                            remotePort: Number(e.target.value) || 0,
                        })
                    }
                />
            </div>

            {/* OSC Out (custom text) */}
            <div className="mt-3 rounded-lg border border-slate-700/60 p-3 space-y-3">
                <div className="text-xs uppercase tracking-widest text-slate-400">
                    OSC Out (Text Time)
                </div>

                <label className="flex items-center gap-3 text-slate-200 text-sm">
                    <Toggle
                        checked={cfg.outEnabled}
                        onChange={(checked) =>
                            setCfg({
                                ...cfg,
                                outEnabled: checked,
                            })
                        }
                    />
                    <span>Send time as text</span>
                </label>

                <Input
                    label="Outgoing Address"
                    value={cfg.outAddress}
                    disabled={!cfg.outEnabled}
                    onChange={(e) =>
                        setCfg({
                            ...cfg,
                            outAddress: e.target.value,
                        })
                    }
                    hint="Format: (HH:)MM:SS as a single string argument"
                />
            </div>

            <Button
                variant="secondary"
                fullWidth
                onClick={apply}
                className="mt-2"
            >
                Apply / Restart OSC
            </Button>
        </div>
    );
}
