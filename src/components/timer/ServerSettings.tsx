import React from "react";
import { useHttpConfig } from "../../hooks/useHttpConfig";
import { Input } from "../ui/Input";
import { Toggle } from "../ui/Toggle";
import { Button } from "../ui/Button";
import {SettingsCard} from "../ui/SettingsCard.tsx";
import {SectionLabel} from "../ui/SectionLabel.tsx";
import {SettingsRow} from "../ui/SettingsRow.tsx";

export const ServerSettings: React.FC = () => {
    const { enabled, port, setEnabled, setPort, apply } = useHttpConfig();

    const supported = !!window.oscTimerAPI?.setHttpConfig;

    if (!supported) {
        return (
            <div className="text-xs text-slate-500">
                HTTP server control is not available in this build.
            </div>
        );
    }

    return (
        <SettingsCard>
            <SectionLabel>
                HTTP server
            </SectionLabel>

            <SettingsRow>
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300">
                    Enable HTTP server
                </span>
                <Toggle
                    checked={enabled}
                    onChange={(value) => setEnabled(value)}
                />
            </SettingsRow>

            <SettingsRow>
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300">
                    Port
                </span>
                <Input
                    type="number"
                    charWidth={10}
                    value={port.toString()}
                    onChange={(e) =>
                        setPort(Number(e.target.value) || 0)
                    }
                    disabled={!enabled}
                />
            </SettingsRow>

            <div className="flex justify-end pt-2">
                <Button
                    variant="secondary"
                    size="sm"
                    onClick={apply}
                >
                    Apply
                </Button>
            </div>
        </SettingsCard>

    );
};
