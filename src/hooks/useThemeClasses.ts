
import { useDisplayContext } from "../context/AppContext";

export function useThemeClasses() {
    const { theme } = useDisplayContext();

    const appBg =
        theme === "dark"
            ? "bg-slate-950 text-slate-100"
            : "bg-slate-50 text-slate-950";

    const panelBg =
        theme === "dark"
            ? "bg-slate-900/90 border-slate-700/40"
            : "bg-white/90 border-slate-200";

    return { appBg, panelBg };
}
