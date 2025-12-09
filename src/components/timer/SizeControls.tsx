import React from "react";
import clsx from "clsx";
import { Button } from "../ui/Button";
import { useDisplayContext } from "../../context/AppContext";
import {SettingsCard} from "../ui/SettingsCard.tsx";
import {SectionLabel} from "../ui/SectionLabel.tsx";
import {SettingsRow} from "../ui/SettingsRow.tsx";

type DisplaySize = "sm" | "md" | "lg" | "xl";

const SIZE_OPTIONS: { id: DisplaySize; label: string }[] = [
    { id: "sm", label: "SM" },
    { id: "md", label: "MD" },
    { id: "lg", label: "LG" },
    { id: "xl", label: "XL" },
];

export const SizeControls: React.FC = () => {
    const { size, setSize } = useDisplayContext();

    return (
        <SettingsCard>
            <SectionLabel>
                Timer size
            </SectionLabel>

            <SettingsRow>
                {SIZE_OPTIONS.map((opt) => {
                    const active = opt.id === size;
                    return (
                        <Button
                            key={opt.id}
                            type="button"
                            variant="text"
                            size="sm"
                            onClick={() => setSize(opt.id)}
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
            </SettingsRow>
        </SettingsCard>
    );
};
