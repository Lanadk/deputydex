/**
 * @jest-environment node
 */
import { keyFigureThemeTasks, menuPageTasks, warmPagesCache } from "@/app/(ui)/_shared/cache-warm/cache-warm-pages";
import { KeyFigureTheme, themesDisponibles } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes.registry";
import { PageSection } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor.types";

const BASE = "http://127.0.0.1:3000";

function mockFetch(body: (url: string) => unknown = () => ({})) {
    return jest.spyOn(global, "fetch").mockImplementation(async (input) => {
        const url = String(input);
        return new Response(JSON.stringify(body(url)), { status: 200 });
    });
}

const calledUrls = (spy: jest.SpyInstance) => spy.mock.calls.map(([input]) => String(input));

describe("cache-warm-pages", () => {
    afterEach(() => jest.restoreAllMocks());

    it("appelle les routes que les pages du menu appellent à l'ouverture, sur le serveur lui-même", async () => {
        const fetchSpy = mockFetch();

        await Promise.all(menuPageTasks(17).map((task) => task.run()));

        expect(calledUrls(fetchSpy)).toEqual(expect.arrayContaining([
            `${BASE}/`,
            `${BASE}/api/deputes/cards/17`,
            `${BASE}/api/groupes/cards/17`,
            `${BASE}/api/legislatures/17/presidence-assemblee`,
            `${BASE}/api/scrutins/list/17?portee=importants&resultat=tous&type=tous&objet=tous&page=1`,
            `${BASE}/api/legislatures/frise`,
            `${BASE}/api/legislatures/17/chiffres`,
            `${BASE}/api/legislatures/17/organisation`,
        ]));
    });

    it("préchauffe aussi les données que l'accueil charge à l'approche de ses sections", async () => {
        const fetchSpy = mockFetch();

        await Promise.all(menuPageTasks(17).map((task) => task.run()));

        const legislature17 = encodeURIComponent(JSON.stringify({ legislature: 17 }));
        expect(calledUrls(fetchSpy)).toEqual(expect.arrayContaining([
            `${BASE}/api/scrutins/list/17?pageSize=4`,
            `${BASE}/api/deputes/tendances/17`,
            `${BASE}/api/scrutins/plus-serre/17`,
            `${BASE}/api/statistics/votes/positions?filters=${legislature17}`,
            `${BASE}/api/statistics/scrutins/participation`,
            `${BASE}/api/statistics/legislatures/presence-moyenne-deputes-presents?filters=${legislature17}`,
        ]));
    });

    it("une tâche par section chargée de chaque thème, avec la législature en params", async () => {
        const gatewayFn = jest.fn().mockResolvedValue({});
        const section = (id: string, withData = true): PageSection =>
            ({ id, label: id, icon: () => null, cols: 1, blocks: [], ...(withData && { gatewayFn }) });
        const themes = [
            { slug: "age", sections: [section("a"), section("statique", false)] },
            { slug: "femmes", sections: [section("b")] },
        ] as KeyFigureTheme[];

        const tasks = keyFigureThemeTasks(17, themes);
        await Promise.all(tasks.map((task) => task.run()));

        expect(tasks.map((task) => task.label)).toEqual([
            "/statistics/chiffres-cles/age · a",
            "/statistics/chiffres-cles/femmes · b",
        ]);
        expect(gatewayFn).toHaveBeenCalledWith({ legislature: 17 });
    });

    it("couvre tous les thèmes Chiffres clés publiés", () => {
        const sections = themesDisponibles().flatMap((theme) => theme.sections.filter((s) => s.gatewayFn));

        expect(sections.length).toBeGreaterThan(0);
        expect(keyFigureThemeTasks(17)).toHaveLength(sections.length);
    });

    it("préchauffe la législature en cours", async () => {
        const fetchSpy = mockFetch((url) => (url.endsWith("/api/legislatures/current") ? { number: 17 } : {}));

        const report = await warmPagesCache();

        expect(calledUrls(fetchSpy)).toEqual(expect.arrayContaining([`${BASE}/api/legislatures`, `${BASE}/api/deputes/cards/17`]));
        expect(report.total).toBe(2 + menuPageTasks(17).length + keyFigureThemeTasks(17).length);
    });

    it("sans législature en cours, n'appelle rien d'autre", async () => {
        const fetchSpy = jest.spyOn(global, "fetch").mockImplementation(async (input) =>
            String(input).endsWith("/current") ? new Response(null, { status: 404 }) : new Response("[]", { status: 200 })
        );

        await expect(warmPagesCache()).rejects.toThrow("Législature en cours introuvable");
        expect(fetchSpy).toHaveBeenCalledTimes(2);
    });
});
