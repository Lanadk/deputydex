import { CacheWarmTask, runCacheWarmTasks } from "@/app/_shared/cache/cache-warm";

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("runCacheWarmTasks", () => {
    it("exécute toutes les tâches et relève les échecs sans s'arrêter", async () => {
        const ran: string[] = [];
        const task = (label: string, fail = false): CacheWarmTask => ({
            label,
            run: async () => {
                ran.push(label);
                if (fail) throw new Error(`${label} KO`);
            },
        });

        const report = await runCacheWarmTasks([task("a"), task("b", true), task("c")], 2);

        expect(ran.sort()).toEqual(["a", "b", "c"]);
        expect(report).toEqual({ total: 3, failures: [{ label: "b", error: "b KO" }] });
    });

    it("ne lance jamais plus de tâches à la fois que la limite", async () => {
        let enCours = 0;
        let max = 0;
        const tasks = Array.from({ length: 10 }, (_, i): CacheWarmTask => ({
            label: String(i),
            run: async () => {
                enCours++;
                max = Math.max(max, enCours);
                await tick();
                enCours--;
            },
        }));

        await runCacheWarmTasks(tasks, 3);

        expect(max).toBe(3);
    });

    it("liste vide : rien à faire", async () => {
        expect(await runCacheWarmTasks([])).toEqual({ total: 0, failures: [] });
    });
});
