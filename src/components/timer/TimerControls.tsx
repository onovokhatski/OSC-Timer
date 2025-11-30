import React from "react";
import { Button } from "../ui/Button";

interface TimerControlsProps {
    running: boolean;
    onStart: () => void;
    onStop: () => void;
    onReset: () => void;
}

export const TimerControls: React.FC<TimerControlsProps> = ({
                                                                running,
                                                                onStart,
                                                                onStop,
                                                                onReset,
                                                            }) => {
    return (
        <div className="flex gap-3 mt-1">
            <Button
                variant="primary"
                onClick={onStart}
                className="flex-1"
                // визуальный сигнал что таймер уже идет
                style={{
                    background: running ? "rgba(34,197,94,0.35)" : undefined,
                }}
            >
                Start
            </Button>

            <Button
                variant="danger"
                onClick={onStop}
                className="flex-1"
            >
                Stop
            </Button>

            <Button
                variant="secondary"
                onClick={onReset}
                className="flex-1"
            >
                Reset
            </Button>
        </div>
    );
};
