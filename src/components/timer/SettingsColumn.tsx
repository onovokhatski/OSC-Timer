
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
import { useTimerContext, useDisplayContext } from "../../context/AppContext";
import {useThemeClasses} from "../../hooks/useThemeClasses.ts";


export const SettingsColumn: React.FC = () => {
    const [activeTab, setActiveTab] = useState<SettingsTab>("none");

    const {
        mode,
        running,
        countdownMinutes,
        countdownSeconds,
        changeMode,
        changeCountdownMinutes,
        changeCountdownSeconds,
    } = useTimerContext();

    const {
        designId,
        theme,
        pageTransparent,
        label,
        showStatus,
        size,
        accentColor,
        digitColor,
        fontFamily,
        setDesignId,
        setAccentColor,
        setDigitColor,
        setFontFamily,
        setLabel,
        setSize,
        toggleTheme,
        togglePageTransparent,
        toggleShowStatus,
    } = useDisplayContext();

    const {panelBg } = useThemeClasses();

    return (
        <section className="flex flex-col gap-4">
            <div
                className={`flex-1 rounded-2xl border p-4 shadow-2xl shadow-black/40 ${panelBg}`}
            >
                <SettingsMenu
                    activeTab={activeTab}
                    onChange={setActiveTab}
                />

                {activeTab === "none" && (
                    <div className="h-full flex items-center justify-center text-xs text-slate-500">
                        Select a settings section above.
                    </div>
                )}

                {activeTab === "mode" && (
                    <div className="flex flex-col gap-3 mt-3">
                        <ModeSelector mode={mode} onChange={changeMode} />

                        <CountdownControls
                            mode={mode}
                            running={running}
                            minutes={countdownMinutes}
                            seconds={countdownSeconds}
                            onMinutesChange={changeCountdownMinutes}
                            onSecondsChange={changeCountdownSeconds}
                        />
                    </div>
                )}

                {activeTab === "design" && (
                    <div className="flex flex-col gap-3 mt-3">
                        <DesignControls
                            designId={designId}
                            theme={theme}
                            pageTransparent={pageTransparent}
                            onChangeDesign={setDesignId}
                            onToggleTheme={toggleTheme}
                            onTogglePageTransparent={togglePageTransparent}
                        />

                        <HeaderStatusControls
                            label={label}
                            showStatus={showStatus}
                            setLabel={setLabel}
                            toggleShowStatus={toggleShowStatus}
                        />

                        <SizeControls
                            value={size}
                            onChange={setSize}
                        />

                        <ColorControls
                            accentColor={accentColor}
                            digitColor={digitColor}
                            onAccentChange={setAccentColor}
                            onDigitColorChange={setDigitColor}
                        />

                        <FontSelector
                            value={fontFamily}
                            onChange={setFontFamily}
                        />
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
