import React from "react";
import {Button} from "../ui/Button.tsx";
import {Toggle} from "../ui/Toggle.tsx";

type DesignId = "classic" | "minimal" | "circular";
type Theme = "dark" | "light";

interface DesignControlsProps {
    designId: DesignId;
    theme: Theme;
    pageTransparent: boolean;

    onChangeDesign: (id: DesignId) => void;
    onToggleTheme: () => void;
    onTogglePageTransparent: () => void;
}

export const DesignControls: React.FC<DesignControlsProps> = ({
                                                                  designId,
                                                                  // theme,
                                                                  pageTransparent,
                                                                  onChangeDesign,
                                                                  // onToggleTheme,
                                                                  onTogglePageTransparent,
                                                              }) => {
    const chipBase =
        "px-3 py-1 rounded-lg border text-sm transition cursor-pointer";

    // const chipActive = "border-slate-100/80 bg-slate-100/10";
    // const chipIdle = "border-slate-500/60 hover:bg-slate-700/30";
    const chipActive = "text-green-400 border-green-400";
    const chipIdle = "hover:text-slate-300";

    return (
        <div className="rounded-xl border p-4 bg-slate-900/40 border-slate-700/40 flex flex-col gap-3">
            <div className="text-xs uppercase tracking-widest text-slate-400">
                Design
            </div>

            {/* Design selector */}
            <div className="flex flex-wrap gap-2">
                <Button
                    variant={"text"}
                    type="button"
                    size="sm"
                    onClick={() => onChangeDesign("classic")}
                    className={`${chipBase} ${designId === "classic" ? chipActive : chipIdle}`}
                >
                    Classic
                </Button>

                <Button
                    variant={"text"}
                    type="button"
                    onClick={() => onChangeDesign("minimal")}
                    className={`${chipBase} ${designId === "minimal" ? chipActive : chipIdle}`}
                >
                    Minimal
                </Button>

                <Button
                    variant={"text"}
                    type="button"
                    onClick={() => onChangeDesign("circular")}
                    className={`${chipBase} ${designId === "circular" ? chipActive : chipIdle}`}
                >
                    Circular
                </Button>
            </div>

            {/* Theme toggle */}
            {/*<button*/}
            {/*    type="button"*/}
            {/*    onClick={onToggleTheme}*/}
            {/*    className="w-full rounded-lg px-3 py-2 text-sm border border-slate-500/60 bg-transparent hover:bg-slate-700/30 transition"*/}
            {/*>*/}
            {/*    Theme: {theme === "dark" ? "Dark" : "Light"}*/}
            {/*</button>*/}

            {/* Transparency toggle */}
            <div className="flex items-center justify-between text-sm">
                <span className="text-cyan-400 ml-4">Transparent background</span>
                <Toggle
                    checked={pageTransparent}
                    onChange={onTogglePageTransparent}
                />

            </div>
        </div>
    );
};
