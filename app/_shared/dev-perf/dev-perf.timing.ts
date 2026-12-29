/*
 * En-tête `Server-Timing` des réponses d'API (outil de perf, voir docs/6.DEV-PERF.md).
 */

export type ServerTimingValues = { totalMs: number; sqlMs: number; sqlCount: number; cacheHit: boolean };

/** Relit l'en-tête écrit par deputydex-api ; null s'il est absent ou d'une autre forme. */
export function parseServerTiming(header: string | null): ServerTimingValues | null {
    if (!header) return null;
    const total = /total;dur=([\d.]+)/.exec(header);
    const db = /db;dur=([\d.]+);desc="(\d+) SQL"/.exec(header);
    if (!total || !db) return null;
    return {
        totalMs: Number(total[1]),
        sqlMs: Number(db[1]),
        sqlCount: Number(db[2]),
        cacheHit: /cache;desc="hit"/.test(header),
    };
}
