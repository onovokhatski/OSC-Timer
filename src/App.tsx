import React, { useState } from "react";

import { TimerDisplay } from "./components/timer/TimerDisplay";
import { ModeSelector } from "./components/timer/ModeSelector";
import { CountdownControls } from "./components/timer/CountdownControls";
import { DesignControls } from "./components/timer/DesignControls";
import { ColorControls } from "./components/timer/ColorControls";
import { FontSelector } from "./components/timer/FontSelector";
import { TimerControls } from "./components/timer/TimerControls";

import { useTimerEngine } from "./hooks/useTimerEngine";
import { useDisplayConfig } from "./hooks/useDisplayConfig";
import { OscSettings } from "./components/timer/OscSettings.tsx";
import { OscMonitor } from "./components/timer/OscMonitor.tsx";
import { ServerSettings } from "./components/timer/ServerSettings.tsx";
import {SettingsMenu, type SettingsTab} from "./components/timer/SettingsMenu.tsx";
import {SizeControls} from "./components/timer/SizeControls.tsx";
import { HeaderStatusControls } from "./components/timer/HeaderStatusControls.tsx";


const App: React.FC = () => {
    const {
        designId,
        theme,
        accentColor,
        digitColor,
        pageTransparent,
        fontFamily,
        size,
        label,
        showStatus,
        setSize,
        setDesignId,
        setAccentColor,
        setDigitColor,
        setFontFamily,
        setLabel,
        toggleTheme,
        togglePageTransparent,
        toggleShowStatus,
    } = useDisplayConfig();

    const {
        timeString,
        mode,
        running,
        countdownMinutes,
        countdownSeconds,
        start,
        stop,
        reset,
        changeMode,
        changeCountdownMinutes,
        changeCountdownSeconds,
    } = useTimerEngine();

    const [activeSettingsTab, setActiveSettingsTab] = useState<SettingsTab>("none");

    const appBg =
        theme === "dark"
            ? "bg-slate-950 text-slate-100"
            : "bg-slate-50 text-slate-950";

    const panelBg =
        theme === "dark"
            ? "bg-slate-900/90 border-slate-700/40"
            : "bg-white/90 border-slate-200";

    return (
        <div className={`min-h-screen p-6 flex justify-center ${appBg}`}>
            <div className="w-full max-w-[1120px] grid grid-cols-1 lg:grid-cols-[2fr_1.4fr] gap-6">
                {/* Левая колонка: превью таймера + контролы запуска */}
                <div className="flex flex-col justify-between gap-4">
                        <TimerDisplay
                            timeString={timeString}
                            mode={mode}
                            running={running}
                            designId={designId}
                            theme={theme}
                            digitColor={digitColor}
                            fontFamily={fontFamily}
                            size={size}
                        />
                    <div
                        className={`rounded-2xl border p-4 shadow-xl shadow-black/40 ${panelBg}`}
                    >
                        <TimerControls
                            running={running}
                            onStart={start}
                            onStop={stop}
                            onReset={reset}
                        />
                    </div>
                </div>

                {/* Правая колонка: меню настроек + активный блок настроек */}
                <section className="flex flex-col gap-4">
                    <div
                        className={`flex-1 rounded-2xl border p-4 shadow-2xl shadow-black/40 ${panelBg}`}
                    >
                        <SettingsMenu
                            activeTab={activeSettingsTab}
                            onChange={setActiveSettingsTab}
                        />
                        {activeSettingsTab === "none" && (
                            <div className="h-full flex items-center justify-center text-xs text-slate-500">
                                Select a settings section above.
                            </div>
                        )}

                        {activeSettingsTab === "mode" && (
                            <div className="flex flex-col gap-3">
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

                        {activeSettingsTab === "design" && (
                            <div className="flex flex-col gap-3">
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

                        {activeSettingsTab === "http" && <ServerSettings />}

                        {activeSettingsTab === "osc" && (
                            <div className="flex flex-col gap-3">
                                <OscSettings />
                                <OscMonitor />
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
};

export default App;
