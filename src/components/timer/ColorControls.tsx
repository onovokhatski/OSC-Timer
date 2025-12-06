import React from "react";
import { Input } from "../ui/Input";
import { useDisplayContext } from "../../context/AppContext";

export const ColorControls: React.FC = () => {
    const {
        accentColor,
        digitColor,
        setAccentColor,
        setDigitColor,
    } = useDisplayContext();

    return (
        <div className="rounded-xl border p-4 bg-slate-900/40 border-slate-700/40 flex flex-col gap-4">
            <div className="text-xs uppercase tracking-widest text-slate-400">
                Colors
            </div>

            <Input
                type="color"
                layout="horizontal"
                value={accentColor}
                label="Accent"
                onChange={(e) => setAccentColor(e.target.value)}
                inputClassName="p-0 m-0 w-16 h-8 border-none cursor-pointer"
                wrapperClassName="text-slate-50"
            />

            <Input
                type="color"
                layout="horizontal"
                value={digitColor}
                label="Digits"
                onChange={(e) => setDigitColor(e.target.value)}
                inputClassName="p-0 m-0 w-16 h-8 border-none cursor-pointer"
                wrapperClassName="text-slate-50"
            />
        </div>
    );
};
