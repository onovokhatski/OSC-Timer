import React from "react";

type SettingsRowVariant = "default" | "loose";

interface SettingsRowProps {
    children: React.ReactNode;
    variant?: SettingsRowVariant;
}

export const SettingsRow: React.FC<SettingsRowProps> = ({ children, variant = "default" }) => {
    const baseClasses = "flex items-center";
    const variantClasses =
        variant === "loose"
            ? "gap-10"
            : "justify-between gap-3";

    return (
        <div className={`${baseClasses} ${variantClasses}`}>
            {children}
        </div>
    );
};
