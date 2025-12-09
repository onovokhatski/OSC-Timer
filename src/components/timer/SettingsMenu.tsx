// src/components/layout/SettingsMenu.tsx
import React from "react";
import {Button} from "../ui/Button.tsx";

export type SettingsTab = "none" | "mode" | "design" | "http" | "osc";

interface SettingsMenuProps {
    activeTab: SettingsTab;
    onChange: (tab: SettingsTab) => void;
}

export const SettingsMenu: React.FC<SettingsMenuProps> = ({
                                                              activeTab,
                                                              onChange,
                                                          }) => {
    const tabs: { id: SettingsTab; label: string }[] = [
        { id: "mode", label: "Mode"},
        { id: "design", label: "Design" },
        { id: "http", label: "HTTP server" },
        { id: "osc", label: "OSC" },
    ];

    return (
        <div className="flex flex-col gap-3">
            <div className="flex">
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                        <Button
                            variant={"icon"}
                            key={tab.id}
                            type="button"
                            onClick={() =>
                                onChange(isActive ? "none" : tab.id)
                            }
                            className={
                                "px-0 py-0 text-s font-light bg-transparent border-none outline-none appearance-none cursor-pointer transition-colors " +
                                (isActive
                                    ? "text-green-400"
                                    : "text-slate-400 hover:text-slate-100")
                            }
                        >
                            {tab.label}
                        </Button>
                    );
                })}
            </div>
        </div>
    );
};
