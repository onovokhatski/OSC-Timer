import React from "react";
import clsx from "clsx";

type ButtonVariant = "primary" | "secondary" | "danger" | "ghost" | "text"| "icon";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    iconLeft?: React.ReactNode;
    iconRight?: React.ReactNode;
    loading?: boolean;
    fullWidth?: boolean;
    className?: string;
}

export const Button: React.FC<ButtonProps> = ({
                                                  variant = "primary",
                                                  size = "md",
                                                  iconLeft,
                                                  iconRight,
                                                  loading = false,
                                                  fullWidth = false,
                                                  className,
                                                  type = "button",
                                                  children,
                                                  disabled,
                                                  ...rest
                                              }) => {
    const base =
        "inline-flex items-center justify-center select-none font-semibold rounded-md " +
        "transition-all duration-150 ease-out active:scale-[0.96] active:translate-y-[1px] " +
        "outline-none focus:outline-none";


    const variants: Record<ButtonVariant, string> = {
        primary:
            "bg-emerald-500 hover:bg-emerald-400 text-slate-900 shadow-md shadow-emerald-900/30",

        secondary:
            "bg-sky-500 hover:bg-sky-400 text-slate-900 shadow-md shadow-sky-900/30",

        danger:
            "bg-red-600 hover:bg-red-500 text-white shadow-md shadow-red-900/30",

        ghost:
            "bg-transparent hover:bg-slate-700/40 text-slate-300",

        text:
            "bg-transparent text-slate-400 active:text-slate-100 hover:bg-transparent shadow-none",
        icon:
            "bg-transparent hover:bg-slate-700/40",
    };

    const sizes: Record<ButtonSize, string> = {
        sm: "px-3 py-1.5 text-sm",
        md: "px-4 py-2 text-sm",
        lg: "px-5 py-3 text-base",
    };

    const disabledStyle = "opacity-50 cursor-not-allowed pointer-events-none";

    return (
        <button
            type={type}
            disabled={disabled || loading}
            className={clsx(
                base,
                variants[variant],
                sizes[size],
                fullWidth && "w-full",
                (disabled || loading) && disabledStyle,
                className
            )}
            {...rest}
        >
            {iconLeft && !loading && (
                <span className="mr-2 flex items-center">{iconLeft}</span>
            )}

            {loading ? (
                <span className="flex items-center">
          <svg
              className="h-5 w-5 animate-spin text-current"
              viewBox="0 0 24 24"
          >
            <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
            />
            <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4l3-3-3-3v4a12 12 0 00-12 12h4z"
            />
          </svg>
        </span>
            ) : (
                <span>{children}</span>
            )}

            {iconRight && !loading && (
                <span className="ml-2 flex items-center">{iconRight}</span>
            )}
        </button>
    );
};
