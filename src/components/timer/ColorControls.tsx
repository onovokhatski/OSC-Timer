import React from "react";
import {Input} from "../ui/Input.tsx";


interface ColorControlsProps {
    accentColor: string;
    digitColor: string;

    onAccentChange: (c: string) => void;
    onDigitColorChange: (c: string) => void;
}

export const ColorControls: React.FC<ColorControlsProps> = ({
                                                                accentColor,
                                                                digitColor,
                                                                onAccentChange,
                                                                onDigitColorChange,
                                                            }) => {
    return (
        <div className="rounded-xl border p-4 bg-slate-900/40 border-slate-700/40 flex flex-col gap-4">
            <div className="text-xs uppercase tracking-widest text-slate-400">
                Colors
            </div>
            <Input
                type="color"
                layout={"horizontal"}
                value={accentColor}
                label="Accent"
                onChange={(e) => onAccentChange(e.target.value)}
                inputClassName="p-0 m-0 w-16 h-8 border-none cursor-pointer"
                wrapperClassName="text-slate-50"
            />
            <Input
                type="color"
                layout={"horizontal"}
                value={digitColor}
                label="Digits"
                onChange={(e) => onDigitColorChange(e.target.value)}
                inputClassName="p-0 m-0 w-16 h-8 border-none cursor-pointer"
                wrapperClassName="text-slate-50"
            />
        </div>
    );
};
