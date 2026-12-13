import { arcsAnneau, depuisLeMois, dernieresSemaines, pointsSerie, presenceAssemblee, traceCourbe, valeursDistribution } from "@/app/(ui)/components/home/home-graphiques.helpers";

describe("valeursDistribution / pointsSerie", () => {
    it("lit la forme attendue, vide pour toute autre forme ou rien", () => {
        const items = [{ label: "Pour", value: 3 }];
        expect(valeursDistribution({ shape: "distribution", items })).toEqual(items);
        expect(valeursDistribution({ shape: "scalar", value: 3 })).toEqual([]);
        expect(valeursDistribution(null)).toEqual([]);
        expect(pointsSerie({ shape: "timeseries", points: items })).toEqual(items);
        expect(pointsSerie({ shape: "distribution", items })).toEqual([]);
    });
});

describe("depuisLeMois", () => {
    it("garde les mois à partir de celui du début", () => {
        const points = ["2024-06", "2024-07", "2024-08"].map((label) => ({ label, value: 1 }));
        expect(depuisLeMois(points, "2024-07-18").map((p) => p.label)).toEqual(["2024-07", "2024-08"]);
        expect(depuisLeMois(points, null)).toHaveLength(3);
    });
});

describe("dernieresSemaines", () => {
    it("des semaines du lundi au dimanche, jusqu'à la date la plus récente", () => {
        const semaines = dernieresSemaines(["2024-07-10", "2024-07-18", "2024-07-15"], 2);

        expect(semaines).toHaveLength(2);
        expect(semaines[0]![0]).toBe("2024-07-08");
        expect(semaines[1]![3]).toBe("2024-07-18");
        expect(semaines[1]!.slice(4)).toEqual([null, null, null]);
    });

    it("aucune date : aucune semaine", () => {
        expect(dernieresSemaines([], 10)).toEqual([]);
    });
});
describe("presenceAssemblee", () => {
    it("niveau relatif au jour le plus fréquenté de la période, moyenne des jours de séance affichés", () => {
        const { semaines, joursActifs, moyenne } = presenceAssemblee([
            { label: "2024-06-03", value: 577 },
            { label: "2024-07-09", value: 100 },
            { label: "2024-07-10", value: 400 },
            { label: "2024-07-18", value: 250 },
        ], 2);

        expect(semaines[0]![1]).toEqual({ date: "2024-07-09", level: 1 });
        expect(semaines[0]![2]).toEqual({ date: "2024-07-10", level: 4 });
        expect(semaines[0]![3]).toEqual({ date: "2024-07-11", level: 0 });
        expect(semaines[1]![3]).toEqual({ date: "2024-07-18", level: 3 });
        expect(joursActifs).toBe(3);
        expect(moyenne).toBe(250);
    });

    it("aucune séance : aucune semaine, pas de moyenne", () => {
        expect(presenceAssemblee([], 26)).toEqual({ semaines: [], joursActifs: 0, moyenne: null });
    });
});

describe("arcsAnneau", () => {
    it("parts du total, bout à bout", () => {
        const arcs = arcsAnneau([{ label: "Pour", value: 3 }, { label: "Contre", value: 1 }]);
        expect(arcs.map((a) => [a.part, a.debut])).toEqual([[0.75, 0], [0.25, 0.75]]);
    });

    it("total nul : aucun arc", () => {
        expect(arcsAnneau([{ label: "Pour", value: 0 }])).toEqual([]);
    });
});

describe("traceCourbe", () => {
    it("du minimum (en bas) au maximum (en haut)", () => {
        expect(traceCourbe([50, 100, 75], 100, 40)).toBe("0,40 50,0 100,20");
    });

    it("moins de deux points : rien", () => {
        expect(traceCourbe([42], 100, 40)).toBe("");
    });
});
