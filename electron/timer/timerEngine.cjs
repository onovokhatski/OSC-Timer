// electron/timer/timerEngine.cjs

class TimerEngine {
    constructor() {
        // countup | countdown | external
        this.mode = 'countup';
        this.running = false;

        // когда последний раз нажали "старт"
        this.startTimestamp = null;
        // сколько уже "накапало" до текущего запуска
        this.accumulatedMs = 0;

        // для обратного отсчёта
        this.durationMs = null;

        // для внешнего источника
        this.externalValueMs = 0;
    }

    getNow() {
        return Date.now();
    }

    // Текущее значение таймера в миллисекундах
    getCurrentValueMs() {
        if (this.mode === 'external') {
            return this.externalValueMs;
        }

        // если таймер не бежит — просто возвращаем накопленное
        if (!this.running || this.startTimestamp === null) {
            if (this.mode === 'countup') {
                return this.accumulatedMs;
            }
            if (this.mode === 'countdown' && this.durationMs != null) {
                return Math.max(this.durationMs - this.accumulatedMs, 0);
            }
            return 0;
        }

        // если бежит — считаем от момента старта
        const now = this.getNow();
        const delta = now - this.startTimestamp;
        const total = this.accumulatedMs + delta;

        if (this.mode === 'countup') {
            return total;
        }

        if (this.mode === 'countdown' && this.durationMs != null) {
            return Math.max(this.durationMs - total, 0);
        }

        return 0;
    }

    // -------- РЕЖИМЫ И КОМАНДЫ --------

    startCountup() {
        this.mode = 'countup';
        if (!this.running) {
            this.startTimestamp = this.getNow();
            this.running = true;
        }
    }

    startCountdown(durationMs) {
        this.mode = 'countdown';
        this.durationMs = durationMs;
        this.accumulatedMs = 0;
        this.startTimestamp = this.getNow();
        this.running = true;
    }

    stop() {
        if (this.running && this.startTimestamp !== null) {
            const now = this.getNow();
            this.accumulatedMs += now - this.startTimestamp;
        }
        this.running = false;
        this.startTimestamp = null;
    }

    reset() {
        this.running = false;
        this.startTimestamp = null;
        this.accumulatedMs = 0;
        // durationMs для countdown оставляем, чтобы можно было просто стартануть заново
    }

    setExternalValue(ms) {
        this.mode = 'external';
        this.running = false;
        this.startTimestamp = null;
        this.accumulatedMs = 0;
        this.externalValueMs = ms;
    }

    setMode(mode) {
        this.mode = mode;
    }

    // Полный снимок состояния (будем слать в UI и наружу)
    getState() {
        return {
            mode: this.mode,
            running: this.running,
            valueMs: this.getCurrentValueMs(),
            durationMs: this.durationMs,
        };
    }

    setPreset(mode, durationMs) {
        if (mode === 'countup') {
            this.mode = 'countup';
            this.running = false;
            this.startTimestamp = null;
            this.accumulatedMs = 0;
            this.durationMs = null;
            // externalValueMs можно не трогать
            return;
        }

        if (mode === 'countdown') {
            const dur = typeof durationMs === 'number' ? durationMs : 0;
            this.mode = 'countdown';
            this.running = false;
            this.startTimestamp = null;
            this.accumulatedMs = 0;
            this.durationMs = dur;
            return;
        }

        if (mode === 'external') {
            this.mode = 'external';
            this.running = false;
            this.startTimestamp = null;
            this.accumulatedMs = 0;
            // externalValueMs оставляем как есть — оно будет задаваться setExternalValue
            return;
        }
    }
}

module.exports = TimerEngine;
