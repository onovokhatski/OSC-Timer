import { useEffect, useState } from "react";

type OscCfg = {
    localAddress: string;
    localPort: number;
    remoteAddress: string;
    remotePort: number;
    outEnabled: boolean;
    outAddress: string;
};

export function OscSettings() {
    const [cfg, setCfg] = useState<OscCfg>({
        localAddress: "0.0.0.0",
        localPort: 9000,
        remoteAddress: "127.0.0.1",
        remotePort: 9001,
        outEnabled: false,
        outAddress: "/timer/text",
    });

    const [listenAll, setListenAll] = useState(true);

    // useEffect(() => {
    //     window.oscTimerAPI.onOscConfig((serverCfg) => {
    //         setCfg((prev) => ({
    //             ...prev,
    //             ...serverCfg,
    //             outEnabled: (serverCfg as any).outEnabled ?? prev.outEnabled,
    //             outAddress: (serverCfg as any).outAddress ?? prev.outAddress,
    //         }));
    //         setListenAll(serverCfg.localAddress === "0.0.0.0");
    //     });
    // }, []);

    function hasOutFields(obj: unknown): obj is { outEnabled?: boolean; outAddress?: string } {
        return typeof obj === "object" && obj !== null;
    }
    useEffect(() => {
        window.oscTimerAPI.onOscConfig((serverCfg) => {
            setCfg((prev) => {
                const outEnabled =
                    hasOutFields(serverCfg) && typeof serverCfg.outEnabled === "boolean"
                        ? serverCfg.outEnabled
                        : prev.outEnabled;

                const outAddress =
                    hasOutFields(serverCfg) && typeof serverCfg.outAddress === "string"
                        ? serverCfg.outAddress
                        : prev.outAddress;

                return {
                    ...prev,
                    ...serverCfg,
                    outEnabled,
                    outAddress,
                };
            });

            setListenAll(serverCfg.localAddress === "0.0.0.0");
        });
    }, []);

    function apply() {
        const payload = {
            ...cfg,
            localAddress: listenAll ? "0.0.0.0" : cfg.localAddress,
        };
        window.oscTimerAPI.setOscConfig(payload);
    }

    return (
        <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-4 space-y-3">
            <div className="text-sm uppercase tracking-widest text-slate-300">
                OSC Settings
            </div>

            <label className="flex items-center gap-2 text-slate-200 text-sm">
                <input
                    type="checkbox"
                    checked={listenAll}
                    onChange={(e) => setListenAll(e.target.checked)}
                />
                Listen all (0.0.0.0)
            </label>

            <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                    <div className="text-xs text-slate-400">Local Address</div>
                    <input
                        className="w-full rounded-md bg-slate-800 p-2 text-slate-100 disabled:opacity-50"
                        disabled={listenAll}
                        value={cfg.localAddress}
                        onChange={(e) => setCfg({ ...cfg, localAddress: e.target.value })}
                    />
                </div>

                <div className="space-y-1">
                    <div className="text-xs text-slate-400">Local Port</div>
                    <input
                        className="w-full rounded-md bg-slate-800 p-2 text-slate-100"
                        type="number"
                        value={cfg.localPort}
                        onChange={(e) => setCfg({ ...cfg, localPort: Number(e.target.value) })}
                    />
                </div>

                <div className="space-y-1">
                    <div className="text-xs text-slate-400">Remote Address</div>
                    <input
                        className="w-full rounded-md bg-slate-800 p-2 text-slate-100"
                        value={cfg.remoteAddress}
                        onChange={(e) => setCfg({ ...cfg, remoteAddress: e.target.value })}
                    />
                </div>

                <div className="space-y-1">
                    <div className="text-xs text-slate-400">Remote Port</div>
                    <input
                        className="w-full rounded-md bg-slate-800 p-2 text-slate-100"
                        type="number"
                        value={cfg.remotePort}
                        onChange={(e) =>
                            setCfg({ ...cfg, remotePort: Number(e.target.value) })
                        }
                    />
                </div>
            </div>

            {/* OSC Out (custom text) */}
            <div className="mt-3 rounded-lg border border-slate-700/60 p-3 space-y-2">
                <div className="text-xs uppercase tracking-widest text-slate-400">
                    OSC Out (Text Time)
                </div>

                <label className="flex items-center gap-2 text-slate-200 text-sm">
                    <input
                        type="checkbox"
                        checked={cfg.outEnabled}
                        onChange={(e) =>
                            setCfg({ ...cfg, outEnabled: e.target.checked })
                        }
                    />
                    Send time as text
                </label>

                <div className="space-y-1">
                    <div className="text-xs text-slate-400">Outgoing Address</div>
                    <input
                        className="w-full rounded-md bg-slate-800 p-2 text-slate-100 disabled:opacity-50"
                        disabled={!cfg.outEnabled}
                        value={cfg.outAddress}
                        onChange={(e) =>
                            setCfg({ ...cfg, outAddress: e.target.value })
                        }
                    />
                    <div className="text-[11px] text-slate-500">
                        Format: (HH:)MM:SS as a single string argument
                    </div>
                </div>
            </div>

            <button
                onClick={apply}
                className="mt-2 w-full rounded-md bg-cyan-500/90 py-2 font-semibold text-slate-900 hover:bg-cyan-400 active:scale-[0.98]"
            >
                Apply / Restart OSC
            </button>
        </div>
    );
}
