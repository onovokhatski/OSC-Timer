import React from "react";

const baseCard =
    "rounded-xl border bg-slate-900/40 border-slate-700/40 p-4 flex flex-col gap-3";

const heavyCard =
    "rounded-xl border bg-slate-900/60 border-slate-700 p-4 space-y-3";

interface SettingsCardProps {
    variant?: "default" | "heavy";
    className?: string;
    children: React.ReactNode;
}

export const SettingsCard: React.FC<SettingsCardProps> = ({
                                                              variant = "default",
                                                              className,
                                                              children,
                                                          }) => {
    const variantClass = variant === "heavy" ? heavyCard : baseCard;
    const finalClassName = [variantClass, className].filter(Boolean).join(" ");

    return <section className={finalClassName}>{children}</section>;
};
