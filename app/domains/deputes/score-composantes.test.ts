import { sortComposantesParPoids } from "@/app/domains/deputes/score-composantes";

describe("sortComposantesParPoids", () => {
    it("du plus lourd au plus léger, puis par libellé ; la liste reçue n'est pas modifiée", () => {
        const composantes = [
            { label: "Rapports", poids: 10 },
            { label: "Votes solennels", poids: 20 },
            { label: "Amendements adoptés", poids: 10 },
        ];

        expect(sortComposantesParPoids(composantes).map((c) => c.label))
            .toEqual(["Votes solennels", "Amendements adoptés", "Rapports"]);
        expect(composantes[0]!.label).toBe("Rapports");
    });
});
