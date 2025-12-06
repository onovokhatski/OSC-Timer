import React from "react";
import { useHttpConfig } from "../../hooks/useHttpConfig";
import { Input } from "../ui/Input";
import { Toggle } from "../ui/Toggle";
import { Button } from "../ui/Button";

export const ServerSettings: React.FC = () => {
    const { enabled, port, setEnabled, setPort, apply } = useHttpConfig();

    const supported = !!window.oscTimerAPI?.setHttpConfig;

    if (!supported) {
        return (
            <div className="text-xs text-slate-500">
                HTTP server control is not available in this build.
            </div>
        );
    }

    return (
        <div className="rounded-xl border border-slate-700/50 bg-slate-900/40 p-4 flex flex-col gap-3">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-400">
                HTTP server
            </div>

            <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300">
                    Enable HTTP server
                </span>
                <Toggle
                    checked={enabled}
                    onChange={(value) => setEnabled(value)}
                />
            </div>

            <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300">
                    Port
                </span>
                <Input
                    type="number"
                    charWidth={10}
                    value={port.toString()}
                    onChange={(e) =>
                        setPort(Number(e.target.value) || 0)
                    }
                    disabled={!enabled}
                />
            </div>

            <div className="flex justify-end pt-2">
                <Button
                    variant="secondary"
                    size="sm"
                    onClick={apply}
                >
                    Apply
                </Button>
            </div>
        </div>
    );
};
