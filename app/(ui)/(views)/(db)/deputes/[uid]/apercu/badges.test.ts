import { DeputeBadgeProgressDTO } from "@/app/domains/deputes/dto/depute-badge.dto";
import { toBadgeCaseItems } from "@/app/(ui)/(views)/(db)/deputes/[uid]/apercu/badges";

const count = (current: number | null) => ({ current, target: 500, unit: "count" as const, legislature: null });
const badge = (shape: string, earnedOn: string | null, progress: DeputeBadgeProgressDTO = count(null)) =>
    ({ id: "writer", label: "Plume", description: "Règle", shape, earnedOn, progress, timesEarned: earnedOn ? 1 : 0, history: [] });

describe("toBadgeCaseItems", () => {
    it("badge obtenu : sa date en toutes lettres", () => {
        expect(toBadgeCaseItems([badge("feuille", "2024-10-03")])).toEqual([
            { id: "writer", variant: "feuille", label: "Plume", description: "Règle", earnedOn: "3 octobre 2024" },
        ]);
    });

    it("badge obtenu plusieurs fois : leur nombre", () => {
        const [item] = toBadgeCaseItems([{ ...badge("feuille", "2024-10-03"), timesEarned: 3 }]);

        expect(item?.times).toBe(3);
    });

    it.each<[DeputeBadgeProgressDTO, string]>([
        [count(1250), "Au total : 1 250 (prochain palier : 1 500)"],
        [{ current: 11.6, target: 50, unit: "percent", legislature: 17 }, "En 17e : 11,6 %"],
        [{ current: 3, target: 1, unit: "rank", legislature: 17 }, "En 17e : 3e place"],
    ])("badge obtenu : où il en est %j", (progress, detail) => {
        const [item] = toBadgeCaseItems([badge("feuille", "2024-10-03", progress)]);

        expect(item?.detail).toBe(detail);
    });

    it("taux ou classement obtenu : une ligne par obtention", () => {
        const history = [{ legislature: 16, earnedOn: "2022-11-30", value: 99 }, { legislature: 17, earnedOn: "2025-01-31", value: 98.4 }];
        const [item] = toBadgeCaseItems([{ ...badge("bouclier", "2022-11-30", { current: 98.4, target: 98, unit: "percent", legislature: 17 }), history }]);

        expect(item?.history).toEqual(["16e législature : le 30 novembre 2022 (99 %)", "17e législature : le 31 janvier 2025 (98,4 %)"]);
        expect(item?.detail).toBeUndefined();
    });

    it("badge pas encore obtenu : verrouillé ; forme inconnue : étoile", () => {
        expect(toBadgeCaseItems([badge("inconnue", null)])).toEqual([
            { id: "writer", variant: "etoile", label: "Plume", description: "Règle", locked: true, progress: { label: "0 / 500", ratio: 0 } },
        ]);
    });

    it.each<[DeputeBadgeProgressDTO, string | undefined, number | undefined]>([
        [count(125), "125 / 500", 0.25],
        [{ current: 99, target: 99, unit: "percent", legislature: 17 }, "En 17e : 99 % (objectif : 99 %)", 1],
        [{ current: 40, target: 10, unit: "top_percent", legislature: 16 }, "En 16e : top 40 % (objectif : top 10 %)", 0.25],
        [{ current: 3, target: 1, unit: "rank", legislature: 17 }, "En 17e : 3e place (objectif : 1re place)", 1 / 3],
        [{ current: null, target: 10, unit: "top_percent", legislature: null }, undefined, undefined],
    ])("avancement %j", (progress, label, ratio) => {
        const [item] = toBadgeCaseItems([badge("feuille", null, progress)]);

        expect(item?.progress?.label).toBe(label);
        expect(item?.progress?.ratio).toBe(ratio);
    });
});
