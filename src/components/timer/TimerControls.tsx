import React from "react";
import { Button } from "../ui/Button";
import { useTimerContext } from "../../context/AppContext.tsx";

export const TimerControls: React.FC = () => {
    const {
        running,
        start,
        stop,
        reset,
    } = useTimerContext();

    return (
        <div className="flex gap-3 mt-1 w-[500px] mx-auto">
            <Button
                variant="primary"
                onClick={start}
                className="flex-1"
                style={{
                    background: running ? "rgba(34,197,94,0.35)" : undefined,
                }}
            >
                Start
            </Button>

            <Button
                variant="danger"
                onClick={stop}
                className="flex-1"
            >
                Stop
            </Button>

            <Button
                variant="secondary"
                onClick={reset}
                className="flex-1"
            >
                Reset
            </Button>
        </div>
    );
};
