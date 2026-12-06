/** Un appel du préchauffage : charge une page ou une section comme le ferait un visiteur. */
export type CacheWarmTask = { label: string; run: () => Promise<unknown> };

export type CacheWarmReport = {
    total: number;
    failures: { label: string; error: string }[];
    durationMs: number;
};

/** Appels lancés en même temps au plus : assez pour finir vite, pas assez pour saturer la base. */
export const CACHE_WARM_CONCURRENCY = 4;

/** Exécute toutes les tâches (au plus `concurrency` à la fois) ; un échec n'arrête pas les autres. */
export async function runCacheWarmTasks(
    tasks: CacheWarmTask[],
    concurrency = CACHE_WARM_CONCURRENCY,
): Promise<Omit<CacheWarmReport, "durationMs">> {
    const failures: CacheWarmReport["failures"] = [];
    let next = 0;

    async function worker(): Promise<void> {
        while (next < tasks.length) {
            const task = tasks[next++];
            if (!task) return;
            try {
                await task.run();
            } catch (error) {
                failures.push({ label: task.label, error: error instanceof Error ? error.message : String(error) });
            }
        }
    }

    await Promise.all(Array.from({ length: Math.max(1, Math.min(concurrency, tasks.length)) }, worker));
    return { total: tasks.length, failures };
}
