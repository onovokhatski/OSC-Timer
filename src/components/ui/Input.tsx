import React from "react";
import clsx from "clsx";

type InputVariant = "default" | "ghost";
type InputType = "text" | "number"| "color";

interface InputProps
    extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
    type?: InputType;
    label?: string;
    /**
     * Ширина поля в символах (ch).
     * Например: charWidth={4} → ширина примерно на 4 цифры.
     */
    charWidth?: number;
    /**
     * Показать подсказку под полем (мелкий текст).
     */
    hint?: string;
    variant?: InputVariant;
    wrapperClassName?: string;
    inputClassName?: string;
    layout?: "vertical" | "horizontal";
}

export const Input: React.FC<InputProps> = ({
                                                type = "text",
                                                label,
                                                layout="vertical",
                                                charWidth,
                                                hint,
                                                variant = "default",
                                                className,
                                                style,
                                                wrapperClassName,
                                                inputClassName,
                                                ...rest
                                            }) => {
    const base =
        "block rounded-md border text-sm bg-transparent " +
        "px-2.5 py-1 outline-none transition-colors " +
        "focus-visible:ring-1 focus-visible:ring-sky-400 focus-visible:border-sky-400 " +
        "placeholder:text-slate-500";

    const variants: Record<InputVariant, string> = {
        default: "bg-slate-900/80 border-slate-500 text-slate-100",
        ghost: "border-slate-600 text-slate-100 bg-transparent",
    };

    // ширина в символах (ch)
    const widthStyle =
        typeof charWidth === "number"
            ? { width: `${charWidth}ch`, ...style }
            : style;

    return (
        <label
            className={clsx(
                "text-xs text-slate-300",
                layout === "horizontal"
                    ? "flex flex-row items-center justify-between gap-2"
                    : "flex flex-col gap-1",
                wrapperClassName,
                className
            )}
        >
            {label && (
                <span className="uppercase tracking-[0.18em]">
                    {label}
                </span>
            )}

            <input
                type={type}
                className={clsx(
                    base,
                    variants[variant],
                    "disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-slate-700/40 disabled:text-slate-400 disabled:border-slate-600",
                    inputClassName
                )}
                style={widthStyle}
                {...rest}
            />

            {hint && (
                <span className="text-[11px] text-slate-500">
                    {hint}
                </span>
            )}
        </label>
    );
};
