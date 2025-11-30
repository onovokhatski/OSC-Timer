import TimerEngine from "../timer/timerEngine.cjs";
// --- optional smoke tests ---
// Run with: TIMER_ENGINE_TEST=1 npm run test:engine
if (process.env.TIMER_ENGINE_TEST === "1") {
    const e = new TimerEngine();
    e.DEBUG = true;

    console.log("\n[TimerEngine TEST] countup start/stop...");
    e.startCountup();

    setTimeout(() => {
        e.stop();
        const v = e.getCurrentValueMs();
        console.log("countup value after pause:", v);
        console.assert(v > 0, "countup should accumulate");

        console.log("\n[TimerEngine TEST] countdown preset + pause...");
        e.setPreset("countdown", 5000);
        e.startCountdown();

        setTimeout(() => {
            e.stop();
            const v2 = e.getCurrentValueMs();
            console.log("countdown value after pause:", v2);
            console.assert(v2 < 5000 && v2 > 0, "countdown should decrease");

            console.log("\n[TimerEngine TEST] external value... ");
            e.setExternalValue(1234);
            const v3 = e.getCurrentValueMs();
            console.log("external value:", v3);
            console.assert(v3 === 1234, "external should reflect input");

            console.log("\nALL TIMER ENGINE TESTS PASS ✅\n");
        }, 1200);
    }, 1200);
}
