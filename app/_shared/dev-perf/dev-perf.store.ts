import { ClientPerfRecord } from "@/app/_shared/dev-perf/dev-perf.types";
import { DEV_PERF_MAX_RECORDS } from "@/app/_shared/dev-perf/dev-perf.config";

type Store = { client: ClientPerfRecord[] };

/*
 * Stockage en mémoire du process serveur, sur `globalThis` : en dev, les route
 * handlers et le reste du serveur peuvent charger ce module dans des instances
 * séparées ; `globalThis` garantit un seul stockage par process.
 */
const GLOBAL_KEY = "__deputydexDevPerf";

function store(): Store {
    const g = globalThis as unknown as Record<string, Store | undefined>;
    g[GLOBAL_KEY] ??= { client: [] };
    return g[GLOBAL_KEY]!;
}

function pushBounded<T>(list: T[], item: T) {
    list.push(item);
    if (list.length > DEV_PERF_MAX_RECORDS) list.splice(0, list.length - DEV_PERF_MAX_RECORDS);
}

export function recordClientPerf(records: ClientPerfRecord[]) {
    const s = store();
    for (const r of records) pushBounded(s.client, r);
}

export function getClientPerf(): ClientPerfRecord[] {
    return [...store().client];
}

export function clearDevPerf() {
    store().client = [];
}
