// // src/hooks/useDisplayConfig.ts
// import { useEffect, useMemo, useState } from "react";
//
// type DesignId = "classic" | "minimal" | "circular";
// type Theme = "dark" | "light";
// type DisplaySize = "sm" | "md" | "lg" | "xl";
//
// const STORAGE_KEY = "osc-timer:display-config:v1";
//
// type PersistedDisplayConfig = {
//     designId: DesignId;
//     theme: Theme;
//     accentColor: string;
//     digitColor: string;
//     pageTransparent: boolean;
//     fontFamily: string;
//     size: DisplaySize;
//     label: string;
//     showStatus: boolean;
// };
//
// const DEFAULT_CONFIG: PersistedDisplayConfig = {
//     designId: "circular",
//     theme: "dark",
//     accentColor: "#22d3ee",
//     digitColor: "#f9fafb",
//     pageTransparent: false,
//     fontFamily: "Inter",
//     size: "lg",
//     label: "SHOW TIMER",
//     showStatus: true,
// };
//
// function loadInitialConfig(): PersistedDisplayConfig {
//     try {
//         const raw = window.localStorage.getItem(STORAGE_KEY);
//         if (!raw) return DEFAULT_CONFIG;
//
//         const parsed = JSON.parse(raw) as Partial<PersistedDisplayConfig>;
//
//         return {
//             designId: parsed.designId ?? DEFAULT_CONFIG.designId,
//             theme: parsed.theme ?? DEFAULT_CONFIG.theme,
//             accentColor: parsed.accentColor ?? DEFAULT_CONFIG.accentColor,
//             digitColor: parsed.digitColor ?? DEFAULT_CONFIG.digitColor,
//             pageTransparent:
//                 typeof parsed.pageTransparent === "boolean"
//                     ? parsed.pageTransparent
//                     : DEFAULT_CONFIG.pageTransparent,
//             fontFamily: parsed.fontFamily ?? DEFAULT_CONFIG.fontFamily,
//             size: parsed.size ?? DEFAULT_CONFIG.size,
//             label: parsed.label ?? DEFAULT_CONFIG.label,
//             showStatus:
//                 typeof parsed.showStatus === "boolean"
//                     ? parsed.showStatus
//                     : DEFAULT_CONFIG.showStatus,
//         };
//     } catch (err) {
//         console.warn("[displayConfig] Failed to parse localStorage:", err);
//         return DEFAULT_CONFIG;
//     }
// }
//
// export function useDisplayConfig() {
//
//     const initial = useMemo(() => loadInitialConfig(), []);
//
//     const [designId, setDesignId] = useState<DesignId>(initial.designId);
//     const [theme, setTheme] = useState<Theme>(initial.theme);
//     const [accentColor, setAccentColor] = useState(initial.accentColor);
//     const [digitColor, setDigitColor] = useState(initial.digitColor);
//     const [pageTransparent, setPageTransparent] = useState(
//         initial.pageTransparent
//     );
//     const [fontFamily, setFontFamily] = useState(initial.fontFamily);
//     const [size, setSize] = useState<DisplaySize>(initial.size);
//     const [label, setLabel] = useState(initial.label);
//     const [showStatus, setShowStatus] = useState(initial.showStatus);
//
//     const toggleTheme = () =>
//         setTheme((prev) => (prev === "dark" ? "light" : "dark"));
//
//     const togglePageTransparent = () =>
//         setPageTransparent((prev) => !prev);
//
//     const toggleShowStatus = () =>
//         setShowStatus((prev) => !prev);
//
//     // Sync settings to:
//     // 1. external timer-page via oscTimerAPI
//     // 2. localStorage
//     useEffect(() => {
//         const config: DisplayConfigPartial = {
//             designId,
//             theme,
//             accentColor,
//             digitColor,
//             fontFamily,
//             pageTransparent,
//             size,
//             label,
//             showStatus,
//         };
//
//         // отправляем в зеркало (timer.html)
//         window.oscTimerAPI?.setDisplayConfig?.(config);
//
//         // сохраняем в localStorage
//         const toSave: PersistedDisplayConfig = {
//             designId,
//             theme,
//             accentColor,
//             digitColor,
//             pageTransparent,
//             fontFamily,
//             size,
//             label,
//             showStatus,
//         };
//
//         try {
//             window.localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
//         } catch (err) {
//             console.warn("[displayConfig] Failed to save localStorage:", err);
//         }
//     }, [
//         designId,
//         theme,
//         accentColor,
//         digitColor,
//         pageTransparent,
//         fontFamily,
//         size,
//         label,
//         showStatus,
//     ]);
//
//     return {
//         designId,
//         theme,
//         accentColor,
//         digitColor,
//         pageTransparent,
//         fontFamily,
//         size,
//         label,
//         showStatus,
//
//         // setters
//         setDesignId,
//         setAccentColor,
//         setDigitColor,
//         setFontFamily,
//         setSize,
//         setLabel,
//
//         // toggles
//         toggleTheme,
//         togglePageTransparent,
//         toggleShowStatus,
//     };
// }

// src/hooks/useDisplayConfig.ts
import { useEffect, useState } from "react";
import {
    loadDisplaySettings,
    saveDisplaySettings,
    type DisplaySettings,
} from "../settings/storage";

type DesignId = "classic" | "minimal" | "circular";
type Theme = "dark" | "light";
type DisplaySize = "sm" | "md" | "lg" | "xl";

export function useDisplayConfig() {
    // начальные значения сразу из общего storage
    const initial = loadDisplaySettings();

    const [designId, setDesignId] = useState<DesignId>(initial.designId);
    const [theme, setTheme] = useState<Theme>(initial.theme);
    const [accentColor, setAccentColor] = useState(initial.accentColor);
    const [digitColor, setDigitColor] = useState(initial.digitColor);
    const [pageTransparent, setPageTransparent] = useState(
        initial.pageTransparent,
    );
    const [fontFamily, setFontFamily] = useState(initial.fontFamily);
    const [size, setSize] = useState<DisplaySize>(initial.size);
    const [label, setLabel] = useState(initial.label);
    const [showStatus, setShowStatus] = useState(initial.showStatus);

    const toggleTheme = () =>
        setTheme((prev) => (prev === "dark" ? "light" : "dark"));

    const togglePageTransparent = () =>
        setPageTransparent((prev) => !prev);

    const toggleShowStatus = () =>
        setShowStatus((prev) => !prev);

    // единый эффект: отправляем конфиг в timer-page + сохраняем в storage
    useEffect(() => {
        const cfg: DisplaySettings = {
            designId,
            theme,
            accentColor,
            digitColor,
            pageTransparent,
            fontFamily,
            size,
            label,
            showStatus,
        };

        // отправка в веб-страницу
        if (window.oscTimerAPI?.setDisplayConfig) {
            window.oscTimerAPI.setDisplayConfig(cfg);
        }

        // сохранение локально
        saveDisplaySettings(cfg);
    }, [
        designId,
        theme,
        accentColor,
        digitColor,
        pageTransparent,
        fontFamily,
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

        toggleTheme,
        togglePageTransparent,
        toggleShowStatus,
    };
}
