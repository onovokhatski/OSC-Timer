import React from "react";

export const FieldLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300">
        {children}
    </div>
);
