import React from "react";
import type {IconProps} from "./types.ts";


export const DesignIcon: React.FC<IconProps> = ({
                                                      size = 32,
                                                      // color = "currentColor",
                                                      // className = "",
                                                  }) => {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 64 64"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
        >

            <path
                d="M12 56 L20 18 Q 28 14 38 16 Q 48 18 52 24 Q 48 34 46 44 L16 58 Z"
                stroke="currentColor"
                stroke-width="4"
                stroke-linecap="round"
                stroke-linejoin="round"
            />

            <circle
                cx="32"
                cy="32"
                r="5"
                stroke="currentColor"
                stroke-width="4"
                fill="none"
            />

            <path
                d="M18 54 L32 32"
                stroke="currentColor"
                stroke-width="4"
                stroke-linecap="round"
                stroke-linejoin="round"
            />

            <path
                d="M40 14 L52 20"
                stroke="currentColor"
                stroke-width="4"
                stroke-linecap="round"
            />
            <path
                d="M46 10 L58 16"
                stroke="currentColor"
                stroke-width="4"
                stroke-linecap="round"
            />
        </svg>
    );
};
