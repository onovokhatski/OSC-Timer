import React from "react";

import { TimerDisplay } from "./components/timer/TimerDisplay";
import {SettingsColumn} from "./components/timer/SettingsColumn.tsx";
import {useThemeClasses} from "./hooks/useThemeClasses.ts";


const App: React.FC = () => {

    const { appBg } = useThemeClasses();

    return (
        <div className={`min-h-screen p-6 flex justify-center ${appBg}`}>
            <div className="w-full max-w-[1120px] grid grid-cols-1 lg:grid-cols-[2fr_1.4fr] gap-6">
                <TimerDisplay/>
                <SettingsColumn/>
            </div>
        </div>
    );
};

export default App;
