import { parseServerTiming } from "@/app/_shared/dev-perf/dev-perf.timing";

describe("Server-Timing de l'outil de perf", () => {
    it("relit l'en-tête de deputydex-api", () => {
        expect(parseServerTiming('total;dur=42.3, db;dur=30.0;desc="3 SQL", cache;desc="miss", endpoint;desc="groupe-cohesion"'))
            .toEqual({ totalMs: 42.3, sqlMs: 30, sqlCount: 3, cacheHit: false });
        expect(parseServerTiming('total;dur=12.5, db;dur=0.0;desc="0 SQL", cache;desc="hit"')?.cacheHit).toBe(true);
    });

    it("renvoie null pour un en-tête absent ou d'une autre forme", () => {
        expect(parseServerTiming(null)).toBeNull();
        expect(parseServerTiming("app;dur=12")).toBeNull();
    });
});
