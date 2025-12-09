import React from "react";
import {SettingsMenu, type SettingsTab} from "../timer/SettingsMenu.tsx";

interface TitleBarProps {
    activeTab: SettingsTab;
    onChangeTab: (tab: SettingsTab) => void;
}

export const TitleBar: React.FC<TitleBarProps> = ({ activeTab, onChangeTab }) => {

  return (
    <div className="app-drag-region flex items-center justify-between h-11 px-4 bg-transparent text-xs text-slate-200 select-none">

      <div className="app-no-drag flex items-center gap-2 h-11">
        <div className="flex items-center gap-2">
          <button
            className="w-3 h-3 rounded-full bg-red-600"
            aria-label="Close window"
            disabled
          />
          <button
            className="w-3 h-3 rounded-full bg-yellow-500"
            aria-label="Minimize window"
            disabled
          />
          <button
            className="w-3 h-3 rounded-full bg-green-600"
            aria-label="Zoom window"
            disabled
          />
        </div>

        <span className="ml-2 text-[16px] font-medium tracking-wide text-slate-300">
          OSC Timer
        </span>
      </div>

        <div className="app-no-drag flex pr-8 h-10 ">
            <SettingsMenu activeTab={activeTab} onChange={onChangeTab}/>
        </div>
    </div>
  );
};
