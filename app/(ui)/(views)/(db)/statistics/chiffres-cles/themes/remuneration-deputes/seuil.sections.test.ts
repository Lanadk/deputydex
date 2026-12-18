jest.mock("@/app/(ui)/gateways/remuneration/remuneration.gateway", () => ({
    remunerationGateway: { getAssembleeRemuneration: jest.fn(), getGroupesRemuneration: jest.fn(), getDeputesRemuneration: jest.fn() },
}));

import { libelleEcart, participationsNuage, seuilBlocs } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/remuneration-deputes/seuil.sections";

describe("Chiffres clés — rémunération des député·es", () => {
    it("autour du seuil : retenue, juste au-dessus (0 à 2 votes), dont pile, marge confortable", () => {
        const repartition = [
            { ecart: -6, nbCas: 4, part: 0.3 }, { ecart: -1, nbCas: 4, part: 0.3 }, { ecart: 0, nbCas: 6, part: 0.5 },
            { ecart: 1, nbCas: 14, part: 1.2 }, { ecart: 2, nbCas: 21, part: 1.8 }, { ecart: 3, nbCas: 39, part: 3.3 }, { ecart: 6, nbCas: 947, part: 80.4 },
        ];

        const b = seuilBlocs(repartition);

        expect(b["kpi-seuil-dessous"].data).toEqual({ label: "sous le seuil des 2/3 : retenue · 8 cas", value: "0,6 %" });
        expect(b["kpi-seuil-limite"].data).toEqual({ label: "juste au-dessus : 0 à 2 votes de marge · 41 cas", value: "3,5 %" });
        expect(b["kpi-seuil-pile"].data).toEqual({ label: "dont pile au seuil · 6 cas", value: "0,5 %" });
        expect(b["kpi-seuil-marge"].data).toEqual({ label: "marge confortable : 3 votes ou plus · 986 cas", value: "83,7 %" });
        expect(b.total).toBe(1035);
        expect(libelleEcart(6)).toBe("≥ +6");
    });

    it("nuage de points : une rangée par session, une série par zone, seuils tracés, info-bulle nominative", () => {
        const point = (uid: string, session: string, taux: number, zone: "retenue" | "juste" | "confortable") => ({
            uid, nom: `Député ${uid}`, groupeCode: "RN", session, votes: 42, participations: Math.round((taux * 42) / 100), taux, ecart: 0, zone,
        });

        const nuage = participationsNuage(["2024-2025", "2025-2026"], [
            point("PA1", "2024-2025", 64.3, "retenue"), point("PA2", "2025-2026", 66.7, "juste"), point("PA3", "2025-2026", 95.2, "confortable"),
        ]);

        expect(nuage.series.map((s) => [s.id, s.color, s.data.length])).toEqual([
            ["retenue", "var(--ui-danger)", 1], ["juste", "var(--ui-warning)", 1], ["confortable", "var(--ui-success)", 1],
        ]);
        expect(nuage.yTicks).toEqual([{ value: 0, label: "2024-2025" }, { value: 1, label: "2025-2026" }]);
        expect(nuage.referenceLines.map((r) => r.x)).toEqual([50, 200 / 3]);
        const [p1] = nuage.series[0]!.data;
        expect(Math.abs(p1!.y - 0)).toBeLessThanOrEqual(0.35);
        expect(p1!.label).toBe("Député PA1 (RN) · 2024-2025 : 27 votes sur 42 (64,3 %)");
        expect(nuage.xMin).toBe(40);
    });
});
