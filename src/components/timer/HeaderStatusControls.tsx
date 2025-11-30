import React from "react";
import { Input } from "../ui/Input";
import { Toggle } from "../ui/Toggle";

interface HeaderStatusProps {
    label: string;
    showStatus: boolean;
    setLabel: (v: string) => void;
    toggleShowStatus: () => void;
}

export const HeaderStatusControls: React.FC<HeaderStatusProps> = ({
                                                                      label,
                                                                      showStatus,
                                                                      setLabel,
                                                                      toggleShowStatus,
                                                                  }) => {
    return (
        <div className="rounded-xl border border-slate-700/50 bg-slate-900/40 p-4 flex flex-col gap-3">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-400">
                Header &amp; status
            </div>

            <div className="flex flex-col gap-2">
                <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300">
                    Timer label
                </label>
                <Input
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder="SHOW TIMER"
                    maxLength={40}
                />
            </div>

            <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300">
                    Show status line
                </span>
                <Toggle checked={showStatus} onChange={toggleShowStatus} />
            </div>
        </div>
    );
};
