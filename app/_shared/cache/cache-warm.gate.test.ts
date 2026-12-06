import { allowCacheWarmAgain, finishCacheWarm, parisDay, tryStartCacheWarm } from "@/app/_shared/cache/cache-warm.gate";

const MATIN = new Date("2026-12-07T06:15:00Z");
const SOIR = new Date("2026-12-07T20:00:00Z");
const LENDEMAIN = new Date("2026-12-08T06:15:00Z");

describe("cache-warm.gate", () => {
    beforeEach(() => {
        delete (globalThis as { __cacheWarmState?: unknown }).__cacheWarmState;
    });

    it("compte les jours à l'heure de Paris", () => {
        expect(parisDay(new Date("2026-12-07T23:30:00Z"))).toBe("2026-12-08");
        expect(parisDay(MATIN)).toBe("2026-12-07");
    });

    it("refuse un second préchauffage pendant qu'un premier tourne", () => {
        expect(tryStartCacheWarm(MATIN)).toBe("start");
        expect(tryStartCacheWarm(MATIN)).toBe("running");
    });

    it("au plus un préchauffage par jour", () => {
        tryStartCacheWarm(MATIN);
        finishCacheWarm();

        expect(tryStartCacheWarm(SOIR)).toBe("done-today");
        expect(tryStartCacheWarm(LENDEMAIN)).toBe("start");
    });

    it("le cache vidé autorise un nouveau préchauffage le jour même", () => {
        tryStartCacheWarm(MATIN);
        finishCacheWarm();
        allowCacheWarmAgain();

        expect(tryStartCacheWarm(SOIR)).toBe("start");
    });

    it("le cache vidé pendant un préchauffage n'en lance pas un second en parallèle", () => {
        tryStartCacheWarm(MATIN);
        allowCacheWarmAgain();

        expect(tryStartCacheWarm(MATIN)).toBe("running");
    });
});
