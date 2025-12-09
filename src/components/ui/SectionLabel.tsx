import React from "react";

export const SectionLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <h3 className="text-xs uppercase tracking-[0.2em] text-slate-400 mb-2">
        {children}
    </h3>
);
