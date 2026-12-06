/**
 * Au plus un préchauffage du cache par jour, et jamais deux en même temps : un
 * préchauffage relit la base pour des centaines d'URLs. Vider le cache
 * (`POST /api/revalidate`) autorise un nouveau préchauffage le jour même, pour
 * remplir le cache avec les données qui viennent d'être importées.
 */
export type CacheWarmDecision = "start" | "running" | "done-today";

type CacheWarmState = { running: boolean; day: string | null };

// Sur globalThis : un état unique pour tout le serveur, même si plusieurs routes embarquent ce module.
const store = globalThis as typeof globalThis & { __cacheWarmState?: CacheWarmState };

function state(): CacheWarmState {
    store.__cacheWarmState ??= { running: false, day: null };
    return store.__cacheWarmState;
}

/** Jour calendaire à Paris (AAAA-MM-JJ) : le rythme des imports et du cron. */
export function parisDay(now: Date): string {
    return new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris" }).format(now);
}

/** Réserve le préchauffage du jour, ou dit pourquoi il n'a pas lieu. */
export function tryStartCacheWarm(now: Date): CacheWarmDecision {
    const current = state();
    if (current.running) return "running";
    const today = parisDay(now);
    if (current.day === today) return "done-today";
    current.running = true;
    current.day = today;
    return "start";
}

export function finishCacheWarm(): void {
    state().running = false;
}

/** Le cache vient d'être vidé, ou le préchauffage a été interrompu : un nouveau est permis aujourd'hui. */
export function allowCacheWarmAgain(): void {
    state().day = null;
}
