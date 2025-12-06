
import React, {useState} from "react";
import { SettingsMenu, type SettingsTab } from "./SettingsMenu";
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

export const SettingsColumn: React.FC = () => {
    const [activeTab, setActiveTab] = useState<SettingsTab>("none");
    const { panelBg } = useThemeClasses();

    return (
        <section className="flex flex-col gap-4 overflow-y-auto">
            <div
                className={`flex-1 rounded-2xl border p-4 shadow-2xl shadow-black/40 ${panelBg}`}
            >
                <SettingsMenu activeTab={activeTab} onChange={setActiveTab} />

                {activeTab === "none" && (
                    <div className=" flex items-center justify-center text-xs text-slate-500">
                        Select a settings section above.
                    </div>
                )}

                {activeTab === "mode" && (
                    <div className="flex flex-col gap-3 mt-3">
                        <ModeSelector />
                        <CountdownControls />
                    </div>
                )}

                {activeTab === "design" && (
                    <div className="flex flex-col gap-3 mt-3">
                        <DesignControls />
                        <HeaderStatusControls />
                        <SizeControls />
                        <ColorControls />
                        <FontSelector />
                    </div>
                )}

                {activeTab === "http" && (
                    <div className="mt-3">
                        <ServerSettings />
                    </div>
                )}

                {activeTab === "osc" && (
                    <div className="flex flex-col gap-3 mt-3">
                        <OscSettings />
                        <OscMonitor />
                    </div>
                )}
            </div>
        </section>
    );
};
