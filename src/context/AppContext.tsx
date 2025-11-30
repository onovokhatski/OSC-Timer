// src/context/AppContext.tsx
import React, { createContext, useContext, type ReactNode } from "react";
import { useTimerEngine } from "../hooks/useTimerEngine";
import { useDisplayConfig } from "../hooks/useDisplayConfig";

type AppContextValue = {
    timer: ReturnType<typeof useTimerEngine>;
    display: ReturnType<typeof useDisplayConfig>;
};

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const timer = useTimerEngine();
    const display = useDisplayConfig();

    return (
        <AppContext.Provider value={{ timer, display }}>
            {children}
        </AppContext.Provider>
    );
};

export const useAppContext = () => {
    const ctx = useContext(AppContext);
    if (!ctx) {
        throw new Error("useAppContext must be used within AppProvider");
    }
    return ctx;
};

// Удобные шорткаты
export const useTimerContext = () => useAppContext().timer;
export const useDisplayContext = () => useAppContext().display;
