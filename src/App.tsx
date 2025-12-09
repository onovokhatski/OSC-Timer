import React, {useState} from "react";

import { TimerDisplay } from "./components/timer/TimerDisplay";
import {SettingsColumn} from "./components/timer/SettingsColumn.tsx";
import {useThemeClasses} from "./hooks/useThemeClasses.ts";
import {TitleBar} from "./components/system/TitleBar.tsx";
import type {SettingsTab} from "./components/timer/SettingsMenu.tsx";


const App: React.FC = () => {
    const [activeTab, setActiveTab] = useState<SettingsTab>("none");
    const { appBg } = useThemeClasses();

    return (
        <div className={`flex flex-col w-screen ${appBg}`}>
        <TitleBar activeTab={activeTab} onChangeTab={setActiveTab}/>
        <div className="h-[calc(100vh-2.75rem)] min-w-[960px] flex justify-center px-10 pb-10">
            <div className="w-full max-w-[1440px] flex gap-1.5">
                <TimerDisplay/>
                <SettingsColumn activeTab={activeTab}/>
            </div>
        </div>
        </div>
    );
};

export default App;
