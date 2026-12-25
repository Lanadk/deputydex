import { DeputeBadgeProgressDTO } from "@/app/domains/deputes/dto/depute-badge.dto";
import { toBadgeCaseItems } from "@/app/(ui)/(views)/(db)/deputes/[uid]/apercu/badges";

const count = (current: number | null) => ({ current, target: 500, unit: "count" as const, legislature: null });
const badge = (shape: string, earnedOn: string | null, progress: DeputeBadgeProgressDTO = count(null)) =>
    ({ id: "writer", label: "Plume", description: "Règle", shape, earnedOn, progress });

describe("toBadgeCaseItems", () => {
    it("badge obtenu : sa date en toutes lettres", () => {
        expect(toBadgeCaseItems([badge("feuille", "2024-10-03")])).toEqual([
            { id: "writer", variant: "feuille", label: "Plume", description: "Règle", earnedOn: "3 octobre 2024" },
        ]);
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
        [{ current: null, target: 10, unit: "top_percent", legislature: null }, undefined, undefined],
    ])("avancement %j", (progress, label, ratio) => {
        const [item] = toBadgeCaseItems([badge("feuille", null, progress)]);

        expect(item?.progress?.label).toBe(label);
        expect(item?.progress?.ratio).toBe(ratio);
    });
});
