import { useEffect, useState } from "react";
import { Toggle } from "../ui/Toggle";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";

interface HttpCfg {
    enabled: boolean;
    port: number;
}

export function ServerSettings() {
    const [enabled, setEnabled] = useState<boolean>(false);
    const [port, setPort] = useState<number>(4173);

    // Подписка на обновления из preload → main
    useEffect(() => {
        if (!window.oscTimerAPI?.onHttpConfig) return;

        window.oscTimerAPI.onHttpConfig((cfg: HttpCfg) => {
            if (cfg.enabled !== undefined) setEnabled(cfg.enabled);
            if (cfg.port !== undefined) setPort(cfg.port);
        });
    }, []);

    const applyChanges = () => {
        window.oscTimerAPI?.setHttpConfig({
            enabled,
            port: Number(port),
        });
    };

    return (
        <div className="p-4 rounded-xl border border-slate-700 bg-slate-900/40 flex flex-col gap-4">
            <h2 className="text-lg font-semibold text-slate-200">
                HTTP Server
            </h2>

            <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300">
                    Enable Server
                </span>
                <Toggle checked={enabled} onChange={setEnabled} />
            </div>

            <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300">
                    Port
                </label>
                <Input
                    type="number"
                    value={port}
                    min={1}
                    max={65535}
                    onChange={(e) => setPort(Number(e.target.value))}
                    charWidth={10}
                />
            </div>

            <Button
                variant="secondary"
                size="md"
                onClick={applyChanges}
            >
                Apply
            </Button>

            {enabled && (
                <div className="mt-2 text-slate-400 text-sm leading-relaxed">
                    Timer page will be available at:{" "}
                    <span className="flex flex-wrap text-cyan-300 font-mono">
                        http://YOUR-IP:{port}/timer
                    </span>
                    <br />
                    (replace YOUR-IP with your real network address)
                </div>
            )}
        </div>
    );
}
