// import React from "react";
//
// interface FontSelectorProps {
//     value: string;
//     onChange: (font: string) => void;
// }
//
// const PRESET_FONTS = [
//     "Inter",
//     "Roboto",
//     "Helvetica",
//     "Arial",
//     "SF Pro Display"
// ];
//
// export const FontSelector: React.FC<FontSelectorProps> = ({ value, onChange }) => {
//     return (
//         <div className="rounded-xl border p-4 bg-slate-900/40 border-slate-700/40 flex flex-col gap-4">
//             <div className="text-xs uppercase tracking-widest text-slate-400">
//                 Font
//             </div>
//
//             {/* Preset fonts */}
//             <select
//                 value={value}
//                 onChange={(e) => onChange(e.target.value)}
//                 style={{
//                     padding: "0.3rem 0.5rem",
//                     borderRadius: 6,
//                     border: "1px solid #475569",
//                     background: "#0f172a",
//                     color: "#f1f5f9"
//                 }}
//             >
//                 {PRESET_FONTS.map((f) => (
//                     <option key={f} value={f}>
//                         {f}
//                     </option>
//                 ))}
//             </select>
//
//             {/* Custom font */}
//             <input
//                 type="text"
//                 placeholder="Custom font name"
//                 value={value}
//                 onChange={(e) => onChange(e.target.value)}
//                 style={{
//                     padding: "0.3rem 0.5rem",
//                     borderRadius: 6,
//                     border: "1px solid #475569",
//                     background: "#0f172a",
//                     color: "#f1f5f9"
//                 }}
//             />
//         </div>
//     );
// };

import React from "react";
import clsx from "clsx";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";

interface FontSelectorProps {
    value: string;
    onChange: (font: string) => void;
}

const PRESET_FONTS = [
    "Inter",
    "Roboto",
    "Helvetica",
    "Arial",
    "SF Pro Display",
    "Menlo",
    "Impact",
    "Symbol",
    "Eurostar",
    "gunplay"
];

export const FontSelector: React.FC<FontSelectorProps> = ({ value, onChange }) => {
    const isPreset = PRESET_FONTS.includes(value);

    return (
        <div className="rounded-xl border p-4 bg-slate-900/40 border-slate-700/40 flex flex-col gap-4">
            {/*<div className="text-xs uppercase tracking-widest text-slate-400">*/}
            {/*    Font Family*/}
            {/*</div>*/}

            {/* Preset fonts как чипы */}
            <div className="flex flex-wrap gap-2 max-w-xs">
                {PRESET_FONTS.map((font) => {
                    const active = value === font;
                    return (
                        <Button
                            key={font}
                            type="button"
                            variant="text"
                            size="sm"
                            onClick={() => onChange(font)}
                            className={clsx(
                                "px-2 py-1 text-xs font-medium border ",
                                "transition-colors",
                                active
                                    ? "border-green-400"
                                    : "hover:text-slate-100"
                            )}
                            style={{ fontFamily: font }}
                        >
                            {font}
                        </Button>
                    );
                })}
            </div>

            {/* Custom font name */}
            <Input
                charWidth={20}
                label="Custom font family"
                placeholder="e.g. Eurostile, Gotham, Oswald..."
                value={value}
                onChange={(e) => onChange(e.target.value)}
                layout="vertical"
                wrapperClassName="text-xs"
                inputClassName="text-sm"
            />

             {/*Подпись-примечание*/}
            <div className="text-[11px] text-slate-400">
                <p>The timer will use this font if it&apos;s available in the system</p>
                <p>  or loaded via CSS.</p>
                {!isPreset && value.trim() !== "" && (
                    <span className="text-sky-400"> (custom)</span>
                )}
            </div>
        </div>
    );
};
