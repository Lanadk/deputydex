import { GROUPE_ONGLETS, GROUPES_SECTIONS } from "@/app/(ui)/(views)/(db)/groupes/[code]/config";

describe("Fiche groupe — onglets", () => {
    it("un onglet par thème, ses sections dans l'ordre", () => {
        expect(GROUPE_ONGLETS.map((o) => [o.id, o.sections.map((s) => s.id)])).toEqual([
            ["composition", ["groupe-composition", "groupe-members"]],
            ["activite", ["groupe-activity", "presence"]],
            ["votes", ["votes-cohesion", "votes-bilan", "comportement-politique"]],
        ]);
    });

    it("toutes les sections, à plat, chacune une seule fois", () => {
        const ids = GROUPES_SECTIONS.map((s) => s.id);
        expect(ids).toHaveLength(7);
        expect(new Set(ids).size).toBe(ids.length);
    });
});
