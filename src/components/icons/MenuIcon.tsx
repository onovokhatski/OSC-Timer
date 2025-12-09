import React from "react";
import type {IconProps} from "./types.ts";


export const MenuIcon: React.FC<IconProps> = ({
                                                      size = 32,
                                                      color = "currentColor",
                                                      className = "",
                                                  }) => {
    return (
        <svg width={size} height={size} viewBox="0 0 90 90" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <circle cx="45" cy="21" r="6" fill={color}/>
            <circle cx="45" cy="69" r="6" fill={color}/>
            <circle cx="45" cy="45" r="6" fill={color}/>
        </svg>
    );
};
