import React from "react";
import { Button } from "../ui/Button";
import { useDisplayContext } from "../../context/AppContext";
import {SettingsCard} from "../ui/SettingsCard.tsx";
import {SectionLabel} from "../ui/SectionLabel.tsx";

type DesignId = "classic" | "minimal" | "circular";

const designs: DesignId[] = ["classic", "minimal", "circular"];

export const DesignControls: React.FC = () => {
    const {
        designId,
        setDesignId,
    } = useDisplayContext();

    const chipBase =
        "px-3 py-1 rounded-lg border text-sm transition cursor-pointer";
    const chipActive = "text-green-400 border-green-400";
    const chipIdle = "hover:text-slate-300";

    return (
        <SettingsCard>
            <SectionLabel>
                Design
            </SectionLabel>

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
         </SettingsCard>
    );
};
