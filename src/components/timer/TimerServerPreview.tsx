// src/components/timer/TimerServerPreview.tsx
import React, {useState} from "react";
import {useHttpConfig} from "../../hooks/useHttpConfig.ts";
import {Button} from "../ui/Button.tsx";

const isDev = import.meta.env.DEV;

interface TimerServerPreviewProps {
    scale?: number; // масштаб оставим на всякий случай как опцию
}

export const TimerServerPreview: React.FC<TimerServerPreviewProps> = ({
    scale = 0.6,
}) => {
    const { enabled, port } = useHttpConfig();
    const [reloadKey, setReloadKey] = useState(0);

    // В dev режиме используем Vite dev server, в production - HTTP server
    const useViteServer = isDev;
    const useHttpServer = !isDev && enabled;

    if (!useViteServer && !useHttpServer) {
        return (
            <div className="
                w-full flex items-center justify-center rounded-2xl
                border border-dashed border-slate-700/60 bg-slate-900/40
                text-xs text-slate-400 min-h-[33.75%]"
            >
                HTTP server is disabled. Enable it in "HTTP server" settings.
            </div>
        );
    }

    // В dev режиме используем Vite (5173), в production - HTTP server
    const url = useViteServer
        ? `http://localhost:5173/timer.html`
        : `http://localhost:${port}/timer.html`;

    return (
        <div className="w-full rounded-2xl overflow-hidden bg-black/90 border border-slate-800 relative">
            <div className="absolute top-2 right-2 z-10">
                <Button
                    variant="ghost"
                    type="button"
                    onClick={() => setReloadKey((prev) => prev + 1)}
                    className="text-[11px] uppercase tracking-[0.18em] text-slate-400 hover:text-slate-100 bg-slate-900/70 hover:bg-slate-800/80 px-2 py-1 rounded-md border border-slate-700/60 transition"
                >
                    Reload
                </Button>
            </div>
            {/* контейнер с фиксированным соотношением сторон, чтобы превью выглядело аккуратно */}
            <div style={{ paddingTop: "56.25%", position: "relative" }}>
                <iframe
                    key={reloadKey}
                    src={url}
                    title="Timer output preview"
                    style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: `${100 / scale}%`,
                        height: `${100 / scale}%`,
                        transform: `scale(${scale})`,
                        transformOrigin: "top left",
                        border: "none",
                        // backgroundColor: "white",
                        backgroundImage:
                            "linear-gradient(45deg, #555 25%, transparent 25%)," +
                            "linear-gradient(-45deg, #555 25%, transparent 25%)," +
                            "linear-gradient(45deg, transparent 75%, #555 75%)," +
                            "linear-gradient(-45deg, transparent 75%, #555 75%)",
                        backgroundSize: "20px 20px",
                        backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0px",
                    }}
                />
            </div>
        </div>

    );
};
