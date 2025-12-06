import React from "react";
import { Button } from "../ui/Button";
import { Toggle } from "../ui/Toggle";
import { useDisplayContext } from "../../context/AppContext";

type DesignId = "classic" | "minimal" | "circular";

const designs: DesignId[] = ["classic", "minimal", "circular"];

export const DesignControls: React.FC = () => {
    const {
        designId,
        pageTransparent,
        setDesignId,
        togglePageTransparent,
    } = useDisplayContext();

    const chipBase =
        "px-3 py-1 rounded-lg border text-sm transition cursor-pointer";
    const chipActive = "text-green-400 border-green-400";
    const chipIdle = "hover:text-slate-300";

    return (
        <div className="rounded-xl border p-4 bg-slate-900/40 border-slate-700/40 flex flex-col gap-3">
            <div className="text-xs uppercase tracking-widest text-slate-400">
                Design
            </div>

            <div className="flex flex-wrap gap-2">
                {designs.map((id) => (
                    <Button
                        key={id}
                        variant="text"
                        type="button"
                        size="sm"
                        onClick={() => setDesignId(id)}
                        className={`${chipBase} ${designId === id ? chipActive : chipIdle}`}
                    >
                        {id.charAt(0).toUpperCase() + id.slice(1)}
                    </Button>
                ))}
            </div>

            <div className="flex items-center justify-between text-sm">
                <span className="text-cyan-400 ml-4">Transparent background</span>
                <Toggle
                    checked={pageTransparent}
                    onChange={togglePageTransparent}
                />
            </div>
        </div>
    );
};
