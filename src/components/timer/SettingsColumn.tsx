import React from "react";
import { ModeSelector } from "./ModeSelector";
import { CountdownControls } from "./CountdownControls";
import { DesignControls } from "./DesignControls";
import { ColorControls } from "./ColorControls";
import { FontSelector } from "./FontSelector";
import { SizeControls } from "./SizeControls";
import { HeaderStatusControls } from "./HeaderStatusControls";
import { ServerSettings } from "./ServerSettings";
import { OscSettings } from "./OscSettings";
import { OscMonitor } from "./OscMonitor";

import { useThemeClasses } from "../../hooks/useThemeClasses";
import type {SettingsTab} from "./SettingsMenu.tsx";
import {SettingsSection} from "../ui/SettingsSection.tsx";

export const SettingsColumn: React.FC<{ activeTab: SettingsTab }> = ({ activeTab }) => {
    const { panelBg } = useThemeClasses();

    return (
        <section className="flex flex-col gap-4 overflow-y-auto">
            <div
                className={`flex-1 rounded-2xl  shadow-2xl shadow-black/40 ${panelBg}`}
            >

                {activeTab === "mode" && (
                    <SettingsSection>
                        <ModeSelector />
                        <CountdownControls />
                    </SettingsSection>
                )}

                {activeTab === "design" && (
                    <SettingsSection>
                        <DesignControls />
                        <HeaderStatusControls />
                        <SizeControls />
                        <ColorControls />
                        <FontSelector />
                    </SettingsSection>
                )}

                {activeTab === "http" && (
                    <SettingsSection>
                        <ServerSettings />
                    </SettingsSection>
                )}

                {activeTab === "osc" && (
                    <SettingsSection>
                        <OscSettings />
                        <OscMonitor />
                    </SettingsSection>
                )}
            </div>
        </section>
    );
};
