import React from "react";
import { Input } from "../ui/Input";
import { useTimerContext } from "../../context/AppContext";

export const CountdownControls: React.FC = () => {
    const {
        mode,
        running,
        countdownMinutes,
        countdownSeconds,
        changeCountdownMinutes,
        changeCountdownSeconds,
    } = useTimerContext();

    const disabled = mode !== "countdown" || running;

    return (
        <div className="rounded-xl border p-4 bg-slate-900/40 border-slate-700/40 flex flex-col gap-3">
            <div className="text-xs uppercase tracking-widest text-slate-400">
                Countdown start
            </div>

            <div className="flex gap-3">
                <Input
                    charWidth={8}
                    type="number"
                    label="Minutes"
                    value={countdownMinutes}
                    disabled={disabled}
                    wrapperClassName="flex-1"
                    inputClassName="text-center"
                    onChange={(e) => {
                        const next = Math.max(0, Number(e.target.value) || 0);
                        changeCountdownMinutes(next);
                    }}
                />

                <Input
                    charWidth={8}
                    type="number"
                    label="Seconds"
                    value={countdownSeconds}
                    disabled={disabled}
                    wrapperClassName="flex-1"
                    inputClassName="text-center font-semibold"
                    onChange={(e) => {
                        let next = Number(e.target.value) || 0;
                        next = Math.min(59, Math.max(0, next));
                        changeCountdownSeconds(next);
                    }}
                />
            </div>

            <div className="text-[11px] text-slate-500">
                Edits apply only in Countdown mode and when timer is stopped.
            </div>
        </div>
    );
};
