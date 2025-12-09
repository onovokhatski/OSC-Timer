import React from "react";
import {Input} from "../ui/Input";
import {useDisplayContext} from "../../context/AppContext";
import {Toggle} from "../ui/Toggle.tsx";
import {SettingsCard} from "../ui/SettingsCard.tsx";
import {SectionLabel} from "../ui/SectionLabel.tsx";
import {SettingsRow} from "../ui/SettingsRow.tsx";

export const ColorControls: React.FC = () => {
    const {
        accentColor,
        digitColor,
        setAccentColor,
        setDigitColor,
        pageTransparent,
        togglePageTransparent
    } = useDisplayContext();

    return (
        <SettingsCard>
            <SectionLabel>
                Colors
            </SectionLabel>
            <SettingsRow>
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
            </SettingsRow>

            <div className="
                flex items-center justify-between
                text-xs text-slate-300 uppercase
                tracking-[0.18em]
            ">
                <span>Transparent background</span>
                <Toggle
                    checked={pageTransparent}
                    onChange={togglePageTransparent}
                    className={"mr-2"}
                />
            </div>
        </SettingsCard>
    );
};
