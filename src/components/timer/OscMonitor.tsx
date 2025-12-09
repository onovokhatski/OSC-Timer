import { useEffect, useState } from "react";
import { Button } from "../ui/Button";
import {SettingsCard} from "../ui/SettingsCard.tsx";
import {SectionLabel} from "../ui/SectionLabel.tsx";
import { HintText } from "../ui/HintText.tsx";
import {SettingsRow} from "../ui/SettingsRow.tsx";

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
        <SettingsCard>
            <SettingsRow>
                <SectionLabel>
                    OSC Monitor
                </SectionLabel>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => window.oscTimerAPI.clearOscLog()}
                    className={"bg-slate-700/80 hover:bg-slate-500/80"}
                >
                    Clear
                </Button>
            </SettingsRow>

            <div className="max-h-60 overflow-auto space-y-2 text-sm">
                {log.length === 0 && (
                    <HintText>No OSC messages yet</HintText>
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
        </SettingsCard>
    );
}
