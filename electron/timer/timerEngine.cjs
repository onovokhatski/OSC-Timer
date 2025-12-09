// electron/timer/timerEngine.cjs

class TimerEngine {
    constructor() {
        // 'countup' | 'countdown' | 'external'
        this.mode = "countup";
        this.running = false;

        // timing internals
        this.startTimestamp = null;
        this.accumulatedMs = 0;

        // countdown preset (start value)
        this.presetMs = 0;
        this.durationMs = null; // for UI compatibility

        // external
        this.externalValueMs = 0;

        // debug logging switch
        this.DEBUG = false;
    }

    // -------- logging --------
    log(...args) {
        if (!this.DEBUG) return;
        console.log("[TimerEngine]", ...args);
    }

    // -------- time helpers --------
    getNow() {
        return Date.now();
    }

    sanitizeMs(ms) {
        const n = Number(ms);
        if (!Number.isFinite(n) || n < 0) return 0;
        return n;
    }

    sanitizePreset(ms) {
        return this.sanitizeMs(ms);
    }

    // -------- core value calculation --------
    getCurrentValueMs() {
        if (this.mode === "external") {
            return this.externalValueMs;
        }

        // paused / stopped => return stored value
        if (!this.running || this.startTimestamp === null) {
            if (this.mode === "countup") {
                return this.accumulatedMs;
            }
            if (this.mode === "countdown") {
                return Math.max(this.presetMs - this.accumulatedMs, 0);
            }
            return 0;
        }

        // running => add delta since last start
        const now = this.getNow();
        const delta = now - this.startTimestamp;
        const total = this.accumulatedMs + delta;

        if (this.mode === "countup") {
            return total;
        }

        if (this.mode === "countdown") {
            return Math.max(this.presetMs - total, 0);
        }

        return 0;
    }

    // -------- commands --------

    // start does NOT change preset; only starts ticking
    startCountup() {
        this.setMode("countup");
        this.log("startCountup", { running: this.running, accumulatedMs: this.accumulatedMs });

        if (!this.running) {
            this.startTimestamp = this.getNow();
            this.running = true;
        }

        this.log("state after startCountup", this.getState());
    }

    startCountdown(durationMs) {
        // If switching into countdown, treat durationMs as preset
        if (this.mode !== "countdown") {
            this.setPreset("countdown", durationMs);
        } else {
            // Already countdown: do NOT reset pause; preset changes only via setPreset()
            this.setMode("countdown");
        }

        this.log("startCountdown", { running: this.running, presetMs: this.presetMs, accumulatedMs: this.accumulatedMs });

        if (!this.running) {
            this.startTimestamp = this.getNow();
            this.running = true;
        }

        this.log("state after startCountdown", this.getState());
    }

    // STOP = PAUSE for countup & countdown
    stop() {
        this.log("stop (pause)", { running: this.running });

        if (this.running && this.startTimestamp !== null) {
            const now = this.getNow();
            this.accumulatedMs += now - this.startTimestamp;
        }

        this.running = false;
        this.startTimestamp = null;

        this.log("state after stop", this.getState());
    }

    // RESET = back to initial value of current mode
    reset() {
        this.log("reset", { mode: this.mode });

        this.running = false;
        this.startTimestamp = null;
        this.accumulatedMs = 0;
        // presetMs (for countdown) is preserved

        this.log("state after reset", this.getState());
    }

    // external mode gets value only from outside
    setExternalValue(ms) {
        const safe = this.sanitizeMs(ms);

        this.mode = "external";
        this.running = false;
        this.startTimestamp = null;
        this.accumulatedMs = 0;
        this.externalValueMs = safe;

        this.log("setExternalValue", { externalValueMs: safe });
        this.log("state after setExternalValue", this.getState());
    }

    // used by start* and by IPC/OSC if needed
    setMode(mode) {
        if (mode === "countup") {
            if (this.mode !== "countup") this.setPreset("countup", null);
            return;
        }
        if (mode === "countdown") {
            if (this.mode !== "countdown") this.setPreset("countdown", this.presetMs);
            return;
        }
        if (mode === "external") {
            if (this.mode !== "external") this.setPreset("external", null);
        }
    }

    // snapshot for UI / OSC broadcast
    getState() {
        return {
            mode: this.mode,
            running: this.running,
            valueMs: this.getCurrentValueMs(),
            durationMs: this.mode === "countdown" ? this.presetMs : null,
        };
    }

    // preset switch (single source for mode changes)
    setPreset(mode, durationMs) {
        this.running = false;
        this.startTimestamp = null;
        this.accumulatedMs = 0;

        this.log("setPreset", { mode, durationMs });

        if (mode === "countup") {
            // Переход в режим countup:
            //  - не трогаем presetMs, чтобы сохранить countdown-пресет,
            //  - durationMs для UI в режиме countup всегда null.
            this.mode = "countup";
            this.durationMs = null;
            this.log("state after setPreset(countup)", this.getState());
            return;
        }

        if (mode === "countdown") {
            const dur = this.sanitizePreset(durationMs);
            this.mode = "countdown";
            this.presetMs = dur;
            this.durationMs = dur;
            this.log("state after setPreset(countdown)", this.getState());
            return;
        }

        if (mode === "external") {
            this.mode = "external";
            this.durationMs = null;
            this.log("state after setPreset(external)", this.getState());
            // externalValueMs is preserved
        }
    }

    // change countdown duration without stopping the timer
    setCountdownDuration(durationMs) {
        if (this.mode !== "countdown") return;

        const dur = this.sanitizePreset(durationMs);
        this.presetMs = dur;
        this.durationMs = dur;

        this.log("setCountdownDuration", { durationMs: dur, running: this.running });
        this.log("state after setCountdownDuration", this.getState());
    }
}

module.exports = TimerEngine;
