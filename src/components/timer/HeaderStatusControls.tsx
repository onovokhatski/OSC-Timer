import React from "react";
import { Input } from "../ui/Input";
import { Toggle } from "../ui/Toggle";
import { useDisplayContext } from "../../context/AppContext";
import {SettingsCard} from "../ui/SettingsCard.tsx";
import {SectionLabel} from "../ui/SectionLabel.tsx";
import {SettingsRow} from "../ui/SettingsRow.tsx";

export const HeaderStatusControls: React.FC = () => {
    const {
        label,
        showStatus,
        setLabel,
        toggleShowStatus,
    } = useDisplayContext();

    return (
        <SettingsCard>
            <SectionLabel>
                Header &amp; status
            </SectionLabel>

            <div className="flex flex-col gap-2">
                <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300">
                    Timer label
                </label>
                <Input
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder="SHOW TIMER"
                    maxLength={40}
                />
            </div>

            <SettingsRow>
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300">
                    Show status line
                </span>
                <Toggle checked={showStatus} onChange={toggleShowStatus} />
            </SettingsRow>
        </SettingsCard>
    );
};
