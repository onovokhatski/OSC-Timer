import { describe, it, expect, beforeEach } from "vitest";
import TimerEngine from "./timerEngine.cjs";

describe("TimerEngine", () => {
    let engine: InstanceType<typeof TimerEngine>;

    beforeEach(() => {
        engine = new TimerEngine();
        engine.DEBUG = false;
    });

    it("по умолчанию в режиме countup и на паузе", () => {
        const state = engine.getState();
        expect(state.mode).toBe("countup");
        expect(state.running).toBe(false);
        expect(state.valueMs).toBe(0);
        expect(state.durationMs).toBe(null);
    });

    it("countup: значение растёт со временем", () => {
        let fakeNow = 1_000_000;
        engine.getNow = () => fakeNow;

        engine.startCountup(); // запускаем

        fakeNow += 1500; // прошло 1.5 сек
        const state = engine.getState();

        expect(state.mode).toBe("countup");
        // допускаем небольшую погрешность, но в целом около 1500 мс
        expect(state.valueMs).toBe(1500);
    });

    it("countup: stop останавливает рост и сохраняет accumulatedMs", () => {
        let fakeNow = 1_000_000;
        engine.getNow = () => fakeNow;

        engine.startCountup();
        fakeNow += 2000;
        engine.stop();

        const afterStop = engine.getState();
        expect(afterStop.valueMs).toBe(2000);
        expect(afterStop.running).toBe(false);

        // ещё +3 сек — значение больше не растёт
        fakeNow += 3000;
        const later = engine.getState();
        expect(later.valueMs).toBe(2000);
        expect(later.running).toBe(false);
    });

    it("reset в countup обнуляет значение, но не меняет режим", () => {
        let fakeNow = 1_000_000;
        engine.getNow = () => fakeNow;

        engine.startCountup();
        fakeNow += 1000;
        engine.stop();

        engine.reset();
        const state = engine.getState();

        expect(state.mode).toBe("countup");
        expect(state.running).toBe(false);
        expect(state.valueMs).toBe(0);
    });

    it("countdown: значение убывает и не уходит ниже нуля", () => {
        let fakeNow = 1_000_000;
        engine.getNow = () => fakeNow;

        engine.startCountdown(5000); // 5 сек

        fakeNow += 2000;
        let state = engine.getState();
        expect(state.mode).toBe("countdown");
        expect(state.valueMs).toBe(3000);
        expect(state.durationMs).toBe(5000);

        // перескакиваем далеко вперёд — должно быть 0, не отрицательное
        fakeNow += 10_000;
        state = engine.getState();
        expect(state.valueMs).toBe(0);
    });

    it("stop в countdown ставит паузу и сохраняет остаток", () => {
        let fakeNow = 1_000_000;
        engine.getNow = () => fakeNow;

        engine.startCountdown(10_000); // 10 сек
        fakeNow += 3000;
        engine.stop();

        const paused = engine.getState();
        expect(paused.valueMs).toBe(7000);
        expect(paused.running).toBe(false);

        // ещё +2 сек — значение не меняется
        fakeNow += 2000;
        const later = engine.getState();
        expect(later.valueMs).toBe(7000);
    });

    it("setExternalValue переключает в режим external и использует внешнее значение", () => {
        engine.setExternalValue(12345);

        const state = engine.getState();
        expect(state.mode).toBe("external");
        expect(state.running).toBe(false);
        expect(state.valueMs).toBe(12345);
        expect(state.durationMs).toBe(null);
    });

    it("setCountdownDuration меняет preset на лету, не сбрасывая режим", () => {
        let fakeNow = 1_000_000;
        engine.getNow = () => fakeNow;

        engine.startCountdown(10_000); // 10 сек
        fakeNow += 2000;
        // прошло 2 секунды, осталось около 8000

        engine.setCountdownDuration(20_000); // увеличиваем длительность до 20 сек

        const state = engine.getState();
        expect(state.mode).toBe("countdown");
        expect(state.durationMs).toBe(20_000);
        // текущее значение = preset(20_000) - (накопленные ~2000)
        expect(state.valueMs).toBe(18_000);
    });
});
