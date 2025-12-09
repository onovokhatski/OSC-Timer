import React from "react";

export const HintText: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <p className="text-[11px] text-slate-500">{children}</p>
);
