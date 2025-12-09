import React from "react";

export const SettingsSection: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="flex flex-col gap-3 m-3 w-96">
        {children}
    </div>
);
