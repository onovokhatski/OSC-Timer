import React from "react";
import {Button} from "../ui/Button.tsx";

export type TimerMode = "countup" | "countdown" | "external";

interface ModeSelectorProps {
    mode: TimerMode;
    onChange: (m: TimerMode) => void;
}

export const ModeSelector: React.FC<ModeSelectorProps> = ({ mode, onChange }) => {
    const base =
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-medium cursor-pointer transition";

    const modes: { id: TimerMode; label: string; color: string }[] = [
        { id: "countup", label: "Count up", color: "emerald" },
        { id: "countdown", label: "Countdown", color: "sky" },
        { id: "external", label: "External", color: "fuchsia" },
    ];

    return (
        <div className="rounded-xl border p-4 bg-slate-900/40 border-slate-700/40 flex flex-col gap-3">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-400">
                Mode
            </div>

            <div className="flex flex-wrap gap-2">
                {modes.map((item) => {
                    const isActive = mode === item.id;

                    const colorActive =
                        item.color === "emerald"
                            ? "border-emerald-400 bg-emerald-400/10 text-emerald-100"
                            : item.color === "sky"
                                ? "border-sky-400 bg-sky-400/10 text-sky-100"
                                : "border-fuchsia-400 bg-fuchsia-400/10 text-fuchsia-100";

                    const colorIdle =
                        item.color === "emerald"
                            ? "border-emerald-500/30 text-emerald-100/80 hover:border-emerald-400/70 hover:bg-emerald-400/5"
                            : item.color === "sky"
                                ? "border-sky-500/30 text-sky-100/80 hover:border-sky-400/70 hover:bg-sky-400/5"
                                : "border-fuchsia-500/30 text-fuchsia-100/80 hover:border-fuchsia-400/70 hover:bg-fuchsia-400/5";

                    return (
                        <Button
                            variant={"text"}
                            size={"sm"}
                            key={item.id}
                            onClick={() => onChange(item.id)}
                            className={base + " " + (isActive ? colorActive : colorIdle)}
                        >
                            {item.label}
                        </Button>
                    );
                })}
            </div>
        </div>
    );
};
