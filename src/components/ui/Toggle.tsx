import React from "react";
import clsx from "clsx";

interface ToggleProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    disabled?: boolean;
    className?: string;
}

export const Toggle: React.FC<ToggleProps> = ({
                                                  checked,
                                                  onChange,
                                                  disabled = false,
                                                  className
                                              }) => {
    return (
        <button
            type="button"
            disabled={disabled}
            onClick={() => onChange(!checked)}
            className={clsx(
                "relative inline-flex h-5 w-10 rounded-full transition-all duration-200",
                "outline-none focus:outline-none focus-visible:outline-none",
                checked ? "bg-emerald-500" : "bg-slate-600",
                disabled && "opacity-40 cursor-not-allowed",
                className
            )}
        >
            <span
                className={clsx(
                    "absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all duration-200",
                    checked ? "left-5" : "left-0.5"
                )}
            />
        </button>
    );
};
