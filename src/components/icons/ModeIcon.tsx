import React from "react";
import type {IconProps} from "./types.ts";


export const ModeIcon: React.FC<IconProps> = ({
                                                      size = 24,
                                                      color = "currentColor",
                                                      className = "",
                                                  }) => {
    return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <circle cx="32" cy="32" r="24" stroke={color} stroke-width="6"/>
            <line x1="15.1068" y1="20.7521" x2="31.7521" y2="33.8932" stroke={color} stroke-width="3" stroke-linecap="round"/>
            <line x1="32.0785" y1="33.8801" x2="43.8801" y2="22.9215" stroke={color} stroke-width="3" stroke-linecap="round"/>
        </svg>
    );
};
