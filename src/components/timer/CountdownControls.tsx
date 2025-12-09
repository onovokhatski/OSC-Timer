import React from "react";
import { Input } from "../ui/Input";
import { useTimerContext } from "../../context/AppContext";
import {SettingsCard} from "../ui/SettingsCard.tsx";
import {SectionLabel} from "../ui/SectionLabel.tsx";
import {HintText} from "../ui/HintText.tsx";

export const CountdownControls: React.FC = () => {
    const {
        mode,
        running,
        countdownMinutes,
        countdownSeconds,
        changeCountdownMinutes,
        changeCountdownSeconds,
    } = useTimerContext();

    const disabled = mode !== "countdown" || running;

    return (
        <SettingsCard>
           <SectionLabel>
                Countdown start
           </SectionLabel>

            <div className="flex">
                <Input
                    charWidth={8}
                    type="number"
                    label="Minutes"
                    value={countdownMinutes}
                    disabled={disabled}
                    wrapperClassName="flex-1"
                    inputClassName="text-center"
                    onChange={(e) => {
                        const next = Math.max(0, Number(e.target.value) || 0);
                        changeCountdownMinutes(next);
                    }}
                />

                <Input
                    charWidth={8}
                    type="number"
                    label="Seconds"
                    value={countdownSeconds}
                    disabled={disabled}
                    wrapperClassName="flex-1"
                    inputClassName="text-center font-semibold"
                    onChange={(e) => {
                        let next = Number(e.target.value) || 0;
                        next = Math.min(59, Math.max(0, next));
                        changeCountdownSeconds(next);
                    }}
                />
            </div>

            <HintText>
                Edits apply only in Countdown mode and when timer is stopped.
            </HintText>
        </SettingsCard>
    );
};
