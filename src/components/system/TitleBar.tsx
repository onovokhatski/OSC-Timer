import React, {useState} from "react";
import {SettingsMenu, type SettingsTab} from "../timer/SettingsMenu.tsx";
import {MenuIcon} from "../icons/MenuIcon.tsx";
import {Button} from "../ui/Button.tsx";

interface TitleBarProps {
    activeTab: SettingsTab;
    onChangeTab: (tab: SettingsTab) => void;
}

export const TitleBar: React.FC<TitleBarProps> = ({ activeTab, onChangeTab }) => {
    const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="app-drag-region flex items-center justify-between h-11 bg-transparent text-xs text-slate-200 select-none">

      <div className=" flex flex-1 justify-center items-center gap-2 h-11 ">

        {/*<span className="ml-2 text-[16px] font-light tracking-wide text-slate-300">*/}
        {/*  OSC Timer*/}
        {/*</span>*/}
      </div>

        <div className="app-no-drag flex  h-10">
            <div
                className={
                    "flex gap-2 transition-all duration-100 ease-out transform " +
                    (menuOpen
                        ? "opacity-100 translate-y-0 pointer-events-auto"
                        : "opacity-0 translate-y-4 pointer-events-none")
                }
            >
                {menuOpen&& (<SettingsMenu activeTab={activeTab} onChange={onChangeTab}/>)}
            </div>
            <Button
                variant="icon"
                onClick={() => {
                    setMenuOpen((open) => {
                        if (open) {
                            onChangeTab("none");
                        }
                        return !open;
                    });
                }}
                className=""
            >
                <MenuIcon size={20} className="opacity-80"/>
            </Button>
        </div>
    </div>
  );
};
