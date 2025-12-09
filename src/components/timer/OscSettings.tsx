import {Input} from "../ui/Input";
import {Toggle} from "../ui/Toggle";
import {Button} from "../ui/Button";
import {useOscConfig} from "../../hooks/useOscConfig";
import {SettingsCard} from "../ui/SettingsCard.tsx";
import {SectionLabel} from "../ui/SectionLabel.tsx";
import {SettingsRow} from "../ui/SettingsRow.tsx";

export function OscSettings() {
    const {cfg, setCfg, listenAll, setListenAll, apply} = useOscConfig();

    return (
        <div className="flex flex-col gap-2">
            <SettingsCard>
                <SectionLabel>
                    OSC Settings
                </SectionLabel>

                {/* Listen all toggle */}
               <SettingsRow variant={"loose"}>
                    <Toggle
                        checked={listenAll}
                        onChange={setListenAll}
                    />
                    <span>Listen all (0.0.0.0)</span>
               </SettingsRow>

                {/* Address/Port grid */}
                <div className="grid grid-cols-2 gap-3">
                    <Input
                        charWidth={18}
                        label="Local Address"
                        value={cfg.localAddress}
                        disabled={listenAll}
                        onChange={(e) =>
                            setCfg({
                                ...cfg,
                                localAddress: e.target.value,
                            })
                        }
                    />

                    <Input
                        charWidth={18}
                        label="Local Port"
                        type="number"
                        value={cfg.localPort}
                        onChange={(e) =>
                            setCfg({
                                ...cfg,
                                localPort: Number(e.target.value) || 0,
                            })
                        }
                    />

                    <Input
                        charWidth={18}
                        label="Remote Address"
                        value={cfg.remoteAddress}
                        onChange={(e) =>
                            setCfg({
                                ...cfg,
                                remoteAddress: e.target.value,
                            })
                        }
                    />

                    <Input
                        charWidth={18}
                        label="Remote Port"
                        type="number"
                        value={cfg.remotePort}
                        onChange={(e) =>
                            setCfg({
                                ...cfg,
                                remotePort: Number(e.target.value) || 0,
                            })
                        }
                    />
                </div>
            </SettingsCard>
            {/* OSC Out (custom text) */}
            <SettingsCard>
                <SectionLabel>
                    OSC Out (Text Time)
                </SectionLabel>

               <SettingsRow variant={"loose"}>
                    <Toggle
                        checked={cfg.outEnabled}
                        onChange={(checked) =>
                            setCfg({
                                ...cfg,
                                outEnabled: checked,
                            })
                        }
                    />
                    <span>Send time as text</span>
               </SettingsRow>

                <Input
                    label="Outgoing Address"
                    value={cfg.outAddress}
                    disabled={!cfg.outEnabled}
                    onChange={(e) =>
                        setCfg({
                            ...cfg,
                            outAddress: e.target.value,
                        })
                    }
                    hint="Format: (HH:)MM:SS as a single string argument"
                />
            </SettingsCard>
            <Button
                variant="secondary"
                fullWidth
                onClick={apply}
                className="mt-2"
            >
                Apply / Restart OSC
            </Button>
        </div>
    );
}
