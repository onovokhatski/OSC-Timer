import React from "react";
import type { TimerMode } from "./ModeSelector";
import { Input } from "../ui/Input";

interface CountdownControlsProps {
    mode: TimerMode;
    running: boolean;

    minutes: number;
    seconds: number;

    onMinutesChange: (next: number) => void;
    onSecondsChange: (next: number) => void;
}

export const CountdownControls: React.FC<CountdownControlsProps> = ({
                                                                        mode,
                                                                        running,
                                                                        minutes,
                                                                        seconds,
                                                                        onMinutesChange,
                                                                        onSecondsChange,
                                                                    }) => {
    const disabled = mode !== "countdown" || running;

    return (
        <div className="rounded-xl border p-4 bg-slate-900/40 border-slate-700/40 flex flex-col gap-3">
            <div className="text-xs uppercase tracking-widest text-slate-400">
                Countdown start
            </div>

            <div className="flex gap-3">

                    {/* Minutes */}
                    <Input
                        charWidth={8}
                        type="number"
                        label="Minutes"
                        value={minutes}
                        disabled={disabled}
                        wrapperClassName="flex-1"
                        inputClassName="text-center"
                        onChange={(e) => {
                            const next = Math.max(0, Number(e.target.value) || 0);
                            onMinutesChange(next);
                        }}
                    />

                    {/* Seconds */}
                    <Input
                        charWidth={8}
                        type="number"
                        label="Seconds"
                        value={seconds}
                        disabled={disabled}
                        wrapperClassName="flex-1"
                        inputClassName="text-center font-semibold"
                        onChange={(e) => {
                            let next = Number(e.target.value) || 0;
                            next = Math.min(59, Math.max(0, next));
                            onSecondsChange(next);
                        }}
                    />
                </div>


            {/* Helper text */}
            <div className="text-[11px] text-slate-500">
                Edits apply only in Countdown mode and when timer is stopped.
            </div>
        </div>
    );
};
