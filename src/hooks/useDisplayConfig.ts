import { useEffect, useState } from "react";

type DesignId = "classic" | "minimal" | "circular";
type Theme = "dark" | "light";
type DisplaySize = "sm" | "md" | "lg" | "xl";

export function useDisplayConfig() {
    const [designId, setDesignId] = useState<DesignId>("circular");
    const [theme, setTheme] = useState<Theme>("dark");
    const [accentColor, setAccentColor] = useState("#22d3ee");
    const [digitColor, setDigitColor] = useState("#f9fafb");
    const [pageTransparent, setPageTransparent] = useState(false);
    const [fontFamily, setFontFamily] = useState("Inter");
    const [size, setSize] = useState<DisplaySize>("lg"); // 👈 новый стейт размера

    const [label, setLabel] = useState("SHOW TIMER");
    const [showStatus, setShowStatus] = useState(true);


    const toggleTheme = () =>
        setTheme((prev) => (prev === "dark" ? "light" : "dark"));

    const togglePageTransparent = () =>
        setPageTransparent((prev) => !prev);

    const toggleShowStatus = () =>
        setShowStatus((prev) => !prev);

    // sync to timer-page
    useEffect(() => {
        if (!window.oscTimerAPI) return;

        const config: DisplayConfigPartial = {
            designId,
            theme,
            accentColor,
            digitColor,
            fontFamily,
            pageTransparent,
            size,
            label,
            showStatus,
        };

        window.oscTimerAPI.setDisplayConfig(config);
    }, [
        designId,
        theme,
        accentColor,
        digitColor,
        fontFamily,
        pageTransparent,
        size,
        label,
        showStatus,
    ]);

    return {
        designId,
        theme,
        accentColor,
        digitColor,
        pageTransparent,
        fontFamily,
        size,
        label,
        showStatus,

        setDesignId,
        setAccentColor,
        setDigitColor,
        setFontFamily,
        setSize,
        setLabel,
        setShowStatus,


        toggleTheme,
        togglePageTransparent,
        toggleShowStatus,
    };
}
