// src/designs/types.ts

export type TimerMode = 'countup' | 'countdown' | 'external';

export interface TimerState {
    mode: TimerMode;
    running: boolean;
    valueMs: number;
    durationMs: number | null;
}

export type DisplayDesignId = 'classic' | 'minimal' | string;
export type DisplayTheme = 'dark' | 'light';
export type DisplaySize = 'sm' | 'md' | 'lg' | 'xl';

export interface DisplayConfig {
    designId: DisplayDesignId;
    theme: DisplayTheme;
    accentColor: string;
    size: DisplaySize;
    label: string;
    showStatus: boolean;
    pageTransparent?: boolean;
    digitColor?: string;
    fontFamily?: string;
}

export interface DesignAPI {
    root: HTMLElement;
}

export interface TimerDesign {
    id: string;
    init: (api: DesignAPI) => void;
    applyConfig: (config: DisplayConfig) => void;
    updateState: (state: TimerState) => void;
}
