jest.mock("@/app/(ui)/gateways/remuneration/remuneration.gateway", () => ({
    remunerationGateway: { getAssembleeRemuneration: jest.fn(), getGroupesRemuneration: jest.fn(), getDeputesRemuneration: jest.fn() },
}));

import { buildSimulationRecit, simulationComparaisonNuage, simulationKpis, simulationSessionsNuage } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/remuneration-deputes/simulation.sections";
import { DeputeSimulationSessionDTO, RemunerationSimulationDTO } from "@/app/domains/remuneration/dto/remuneration.dto";
import type { ParagraphItem } from "@/app/(ui)/section-engine";

const texte = (item: ParagraphItem) => ("content" in item ? item.content : "");

describe("Chiffres clés — rémunération des député·es", () => {
    describe("simulation : la retenue sur tous les scrutins", () => {
        const point = (uid: string, session: string, tauxSolennels: number, taux: number, palierSimule: DeputeSimulationSessionDTO["palierSimule"]): DeputeSimulationSessionDTO => ({
            uid, nom: `Député ${uid}`, groupeCode: "RN", session, votesSolennels: 40, participationsSolennels: Math.round((tauxSolennels * 40) / 100),
            tauxSolennels, votes: 4000, participations: Math.round(taux * 40), taux, palier: "aucune", palierSimule,
        });
        const regle = (partRetenue: number, nbDeputesAvecRetenue: number, retenuesTotal: number, tauxMoyen: number) => ({
            nbCasRetenue: 0, partRetenue, nbCasRetenueDeuxTiers: 0, partRetenueDeuxTiers: partRetenue / 2, tauxMoyen, nbDeputesAvecRetenue, retenuesTotal,
        });
        const SIMULATION: RemunerationSimulationDTO = {
            legislature: 17, nbCas: 1178,
            reel: regle(1.4, 130, 247714.58, 89.8),
            simule: regle(99.2, 648, 14739896.07, 25.5),
            sessions: ["2024-2025", "2025-2026"],
            points: [point("PA1", "2024-2025", 95, 20, "deux_tiers"), point("PA2", "2025-2026", 90, 60, "tiers"), point("PA3", "2025-2026", 100, 80, "aucune")],
        };

        it("nuage réel contre simulé : solennels en abscisse, tous les scrutins en ordonnée, couleur = palier simulé", () => {
            const nuage = simulationComparaisonNuage(SIMULATION.points);

            expect(nuage.series.map((s) => [s.id, s.color, s.data.length])).toEqual([
                ["deux_tiers", "var(--ui-danger)", 1], ["tiers", "var(--ui-warning)", 1], ["aucune", "var(--ui-success)", 1],
            ]);
            const [p1] = nuage.series[0]!.data;
            expect([p1!.x, p1!.y]).toEqual([95, 20]);
            expect(p1!.label).toBe("Député PA1 (RN) · 2024-2025 : 800 scrutins sur 4000 (20 %), 38 votes solennels sur 40 (95 %)");
            expect(nuage.colorings.map((c) => [c.id, c.label])).toEqual([["regle", "Retenue simulée"], ["groupe", "Groupe politique"]]);
            const parGroupe = nuage.colorings[1]!.series;
            expect(parGroupe.map((s) => [s.label, s.data.length])).toEqual([["RN", 3]]);
            expect(parGroupe[0]!.color).toMatch(/\S/);
            expect(nuage.referenceLines).toEqual([
                { x: 200 / 3, label: "2/3 des votes solennels : seuil réel", shortLabel: "2/3" }, { y: 200 / 3, label: "2/3 de tous les scrutins", shortLabel: "2/3" }, { y: 50, label: "½", shortLabel: "1/2" },
            ]);
        });

        it("nuage par session : participation à tous les scrutins en abscisse, axe complet", () => {
            const nuage = simulationSessionsNuage(SIMULATION.sessions, SIMULATION.points);

            const [p2] = nuage.series[1]!.data;
            expect(p2!.x).toBe(60);
            expect(Math.abs(p2!.y - 1)).toBeLessThanOrEqual(0.35);
            expect([nuage.xMin, nuage.xMax]).toEqual([0, 100]);
        });

        it("KPI et récit : réel → simulé, en parts, député·es et euros", () => {
            const kpis = simulationKpis(SIMULATION);
            expect(kpis["kpi-simulation-cas"].data).toEqual({ label: "cas sous le seuil des 2/3, sur 1178 : réel → simulé", value: "1,4 % → 99,2 %" });
            expect(kpis["kpi-simulation-montant"].data.value.replace(/\s/g, " ")).toBe("247 715 € → 14 739 896 €");

            const [chiffre, explication] = buildSimulationRecit(SIMULATION).map(texte);
            expect(chiffre).toContain("648 député·es auraient au moins une retenue");
            expect(chiffre).toContain("environ 60 fois plus");
            expect(explication).toContain("89,8 % des votes solennels");
            expect(buildSimulationRecit({ ...SIMULATION, nbCas: 0 })).toHaveLength(1);
        });
    });
});
