import React from "react";
import {useDisplayContext, useTimerContext} from "../../context/AppContext.tsx";
import {TimerControls} from "./TimerControls.tsx";
import {TimerServerPreview} from "./TimerServerPreview.tsx";
import {SettingsRow} from "../ui/SettingsRow.tsx";
import {SectionLabel} from "../ui/SectionLabel.tsx";

export const TimerDisplay: React.FC = () => {
    const {
        designId,
        theme,
        digitColor,
        fontFamily,
        size,
    } = useDisplayContext();

    const {
        timeString,
        mode,
        running,
    } = useTimerContext();

    const panelClass =
        theme === "dark"
            ? "bg-slate-900/90 border-slate-700/40 text-slate-100"
            : "bg-white/90 border-slate-200 text-slate-950";

    // Подбираем размер шрифта под size
    const fontSizeClass =
        size === "sm"
            ? "text-[3rem]"
            : size === "md"
                ? "text-[3.75rem]"
                : size === "lg"
                    ? "text-[4.5rem]"
                    : "text-[5.5rem]"; // xl

    // Меняем трекинг для разных размеров
    const trackingClass =
        size === "sm"
            ? "tracking-[0.12em]"
            : size === "md"
                ? "tracking-[0.15em]"
                : size === "lg"
                    ? "tracking-[0.18em]"
                    : "tracking-[0.2em]";

    return (
        <section
            className={[
                "rounded-2xl border p-2 shadow-2xl shadow-black/40",
                "flex flex-1 flex-col min-h-[620px] gap-6",
                panelClass,
            ].join(" ")}
        >
            <div className="flex flex-col">
                <div>
                    <SectionLabel>
                        OSC Timer
                    </SectionLabel>
                    <h1 className="text-xl font-semibold opacity-90 m-0">
                        Control Panel
                    </h1>
                </div>

                <div className="my-10 flex justify-center">
                    <div
                        className={[
                            "font-extrabold text-center",
                            "drop-shadow-[0_0_28px_rgba(15,23,42,0.9)]",
                            fontSizeClass,
                            trackingClass,
                        ].join(" ")}
                        style={{color: digitColor, fontFamily}}
                    >
                        {timeString}
                    </div>
                </div>
                <SettingsRow>
                    <div>
                        Mode: <strong className="capitalize">{mode}</strong> ·{" "}
                        {running ? "RUNNING" : "STOPPED"}
                    </div>

                    <div>
                        Design: <strong>{designId}</strong> · Theme:{" "}
                        <strong>{theme}</strong>
                    </div>
                </SettingsRow>
            </div>
            <TimerControls/>
            <TimerServerPreview/>
        </section>
    );
};
