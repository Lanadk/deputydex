import { STAT_DISPLAY } from "@/app/(ui)/_shared/statistics/catalog/stat-display.registry";
import { STATS_CATALOG } from "@/app/(ui)/_shared/statistics/catalog/stats-catalog";

const stats = STATS_CATALOG.flatMap((module) => module.stats);

describe("STAT_DISPLAY", () => {
    it("ne règle que l'affichage de stats du catalogue", () => {
        const ids = stats.map((stat) => stat.id);
        expect(Object.keys(STAT_DISPLAY).filter((id) => !ids.includes(id))).toEqual([]);
    });

    it("le catalogue réunit la description d'une stat et son affichage", () => {
        expect(stats.find((stat) => stat.id === "groupes.effectifs")).toMatchObject({ slug: "effectifs", dataShape: "distribution", chartVariant: "parliament-group" });
        expect(stats.find((stat) => stat.id === "groupes.parite")).not.toHaveProperty("chartVariant");
    });
});
