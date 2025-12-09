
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

export const SettingsColumn: React.FC<{ activeTab: SettingsTab }> = ({ activeTab }) => {
    const { panelBg } = useThemeClasses();

    return (
        <section className="flex flex-col gap-4 overflow-y-auto">
            <div
                className={`flex-1 rounded-2xl  shadow-2xl shadow-black/40 ${panelBg}`}
            >

                {activeTab === "mode" && (
                    <div className="flex flex-col gap-3 m-3 w-96">
                        <ModeSelector />
                        <CountdownControls />
                    </div>
                )}

                {activeTab === "design" && (
                    <div className="flex flex-col gap-3 m-3 w-96">
                        <DesignControls />
                        <HeaderStatusControls />
                        <SizeControls />
                        <ColorControls />
                        <FontSelector />
                    </div>
                )}

                {activeTab === "http" && (
                    <div className="m-3 w-96">
                        <ServerSettings />
                    </div>
                )}

                {activeTab === "osc" && (
                    <div className="flex flex-col gap-3 m-3 w-96">
                        <OscSettings />
                        <OscMonitor />
                    </div>
                )}
            </div>
        </section>
    );
};
