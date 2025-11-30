import { useEffect, useState } from "react";
import { Button } from "../ui/Button";

type OscLogEntry = {
    ts: number;
    from: string;
    address: string;
    args: unknown[];
};

export function OscMonitor() {
    const [log, setLog] = useState<OscLogEntry[]>([]);

    useEffect(() => {
        window.oscTimerAPI.onOscLog((entries) => {
            setLog(entries);
        });
    }, []);

    return (
        <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
                <div className="text-sm uppercase tracking-widest text-slate-300">
                    OSC Monitor
                </div>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => window.oscTimerAPI.clearOscLog()}
                    className={"bg-slate-700/80 hover:bg-slate-500/80"}
                >
                    Clear
                </Button>
            </div>

            <div className="max-h-60 overflow-auto space-y-2 text-sm">
                {log.length === 0 && (
                    <div className="text-slate-500">No OSC messages yet</div>
                )}

                {log.map((e, i) => (
                    <div
                        key={i}
                        className="rounded-md bg-slate-800/70 px-3 py-2"
                    >
                        <div className="flex justify-between text-xs text-slate-400">
                            <span>{new Date(e.ts).toLocaleTimeString()}</span>
                            <span>{e.from}</span>
                        </div>
                        <div className="font-mono text-slate-100">{e.address}</div>
                        {e.args?.length > 0 && (
                            <div className="text-slate-300 font-mono text-xs">
                                args: {JSON.stringify(e.args)}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
