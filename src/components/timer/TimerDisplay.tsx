import React from "react";

type TimerMode = "countup" | "countdown" | "external";
type DisplaySize = "sm" | "md" | "lg" | "xl";

interface TimerDisplayProps {
    timeString: string;
    mode: TimerMode;
    running: boolean;
    designId: "classic" | "minimal" | "circular";
    theme: "dark" | "light";
    digitColor: string;
    fontFamily?: string;
    size?: DisplaySize;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({
                                                              timeString,
                                                              mode,
                                                              running,
                                                              designId,
                                                              theme,
                                                              digitColor,
                                                              fontFamily = "Inter",
                                                              size = "lg",
                                                          }) => {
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

    // Можно слегка менять трекинг для больших размеров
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
                "rounded-2xl border p-6 shadow-2xl shadow-black/40",
                "flex flex-col justify-between h-full min-h-[320px]",
                panelClass,
            ].join(" ")}
        >
            <div>
                <div className="text-xs tracking-[0.12em] uppercase opacity-60 mb-1">
                    OSC Timer
                </div>
                <h1 className="text-xl font-semibold opacity-90 m-0">
                    Control Panel
                </h1>
            </div>

            <div className="my-6 flex justify-center">
                <div
                    className={[
                        "font-extrabold text-center",
                        "drop-shadow-[0_0_28px_rgba(15,23,42,0.9)]",
                        fontSizeClass,
                        trackingClass,
                    ].join(" ")}
                    style={{ color: digitColor, fontFamily }}
                >
                    {timeString}
                </div>
            </div>

            <div className="flex flex-wrap justify-between gap-2 text-sm opacity-80">
                <div>
                    Mode: <strong className="capitalize">{mode}</strong> ·{" "}
                    {running ? "RUNNING" : "STOPPED"}
                </div>
                <div>
                    Design: <strong>{designId}</strong> · Theme:{" "}
                    <strong>{theme}</strong>
                </div>
            </div>
        </section>
    );
};
