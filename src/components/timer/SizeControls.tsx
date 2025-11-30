import React from "react";
import clsx from "clsx";
import { Button } from "../ui/Button";

type DisplaySize = "sm" | "md" | "lg" | "xl";

interface SizeControlsProps {
    value: DisplaySize;
    onChange: (size: DisplaySize) => void;
}

const SIZE_OPTIONS: { id: DisplaySize; label: string}[] = [
    { id: "sm", label: "SM"},
    { id: "md", label: "MD"},
    { id: "lg", label: "LG"},
    { id: "xl", label: "XL"},
];

export const SizeControls: React.FC<SizeControlsProps> = ({
                                                              value,
                                                              onChange,
                                                          }) => {
    return (
        <div className="rounded-xl border p-4 bg-slate-900/40 border-slate-700/40 flex flex-col gap-3">
            <div className="text-xs uppercase tracking-widest text-slate-400">
                Timer size
            </div>

            <div className="flex gap-2">
                {SIZE_OPTIONS.map((opt) => {
                    const active = opt.id === value;
                    return (
                        <Button
                            key={opt.id}
                            type="button"
                            variant="text"
                            size="sm"
                            onClick={() => onChange(opt.id)}
                            className={clsx(
                                "w-full justify-start px-3 py-2 text-left border rounded-md transition-colors",
                                active
                                    ? "text-sky-300 border-green-400 bg-slate-800/70 hover:bg-slate-800/80"
                                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/60"
                            )}
                        >
                            <div className="flex flex-col leading-tight">
                                <span className="text-xs font-semibold">
                                    {opt.label}
                                </span>
                            </div>
                        </Button>
                    );
                })}
            </div>
        </div>
    );
};
