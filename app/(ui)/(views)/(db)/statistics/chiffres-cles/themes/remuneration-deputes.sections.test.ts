jest.mock("@/app/(ui)/gateways/remuneration/remuneration.gateway", () => ({
    remunerationGateway: { getAssembleeRemuneration: jest.fn(), getGroupesRemuneration: jest.fn(), getDeputesRemuneration: jest.fn() },
}));

import {
    buildAssembleeRecit,
    buildGroupesRecit,
    buildSimulationRecit,
    libelleEcart,
    participationsNuage,
    REMUNERATION_DEPUTES_SECTIONS,
    seuilBlocs,
    sessionsChart,
    simulationComparaisonNuage,
    simulationKpis,
    simulationSessionsNuage,
} from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/remuneration-deputes.sections";
import { remunerationGateway } from "@/app/(ui)/gateways/remuneration/remuneration.gateway";
import { AssembleeRemunerationDTO, DeputeSimulationSessionDTO, GroupeRemunerationDTO, RemunerationSimulationDTO } from "@/app/domains/remuneration/dto/remuneration.dto";
import { ParagraphItem } from "@/app/(ui)/component-library/template/sections/block-section/block-section-renderer";

const texte = (item: ParagraphItem) => ("content" in item ? item.content : "");

const groupe = (groupeCode: string, brutMensuelMoyen: number, retenueMensuelleMoyenne: number): GroupeRemunerationDTO => ({
    groupeCode, groupeLabel: `Groupe ${groupeCode}`, nbDeputes: 10, brutMensuelMoyen, indemnitesSpecialesMensuellesMoyennes: 100,
    retenueMensuelleMoyenne, nbDeputesAvecRetenue: 2, brutTotal: 0, retenuesTotal: 0,
});

const ASSEMBLEE: AssembleeRemunerationDTO = {
    legislature: 17, nbDeputes: 655, brutTotal: 127949502.91, indemnitesSpecialesTotal: 1374486.84, retenuesTotal: 247714.97,
    brutMensuelMoyen: 7705.24, retenueMensuelleMoyenne: 14.92, brutMensuelMin: 6965.16, brutMensuelMedian: 7637.39, brutMensuelMax: 15249.68,
    nbDeputesAvecRetenue: 130, nbDeputesAvecFonction: 52, repartitionSeuil: [],
    sessions: [{ session: "2026-2027", enCours: true, scrutinsSolennels: 5, nbDeputes: 575, nbDeputesRetenueTiers: 111, nbDeputesRetenueDeuxTiers: 6, tauxParticipationMoyen: 81.3, retenuesTotal: 126496.21 }],
};

describe("Chiffres clés — rémunération des député·es", () => {
    it("récit de l'Assemblée : moyenne, médiane, fonctions et retenues", () => {
        const [, moyenne, detail] = buildAssembleeRecit({ legislature: 17, assemblee: ASSEMBLEE }).map(texte);
        expect(moyenne).toContain("7 705 € brut par mois");
        expect(detail).toContain("52 député·es ont touché une indemnité de fonction");
        expect(detail).toContain("130 ont eu au moins une session avec une retenue");
    });

    it("récit des groupes : le mieux payé, le moins bien payé, le plus de retenues", () => {
        const items = buildGroupesRecit({ legislature: 17, groupes: [groupe("EPR", 7811.18, 12.7), groupe("RN", 7649.63, 2.44), groupe("GDR", 7613.9, 88.43)] }).map(texte);
        expect(items[0]).toMatch(/^Groupe EPR est le groupe dont les député·es touchent le plus/);
        expect(items[1]).toMatch(/^À l'autre bout, Groupe GDR/);
        expect(items[2]).toMatch(/^Les retenues pèsent le plus chez Groupe GDR/);
        expect(buildGroupesRecit({ legislature: 17, groupes: [] })).toEqual([{ type: "text", content: "Données indisponibles pour l'instant." }]);
    });

    it("sessions : retenues d'un tiers et de deux tiers empilées, session en cours signalée", () => {
        expect(sessionsChart(ASSEMBLEE.sessions).data).toEqual([{ label: "2026-2027 (en cours)", tiers: 111, deuxTiers: 6 }]);
    });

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
                { x: 200 / 3, label: "2/3 des votes solennels : seuil réel" }, { y: 200 / 3, label: "2/3 de tous les scrutins" }, { y: 50, label: "½" },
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

    it("classement des groupes : rang dans l'ordre du use-case", async () => {
        (remunerationGateway.getGroupesRemuneration as jest.Mock).mockResolvedValue([groupe("EPR", 7811.18, 1), groupe("RN", 7649.63, 2)]);
        const section = REMUNERATION_DEPUTES_SECTIONS.find((s) => s.id === "remuneration-groupes")!;

        const data = (await section.gatewayFn!({ legislature: 17 })) as unknown as Record<string, { data: unknown }>;

        expect((data["table-remuneration-groupes"] as unknown as { groupeCode: string; rank: number }[]).map((g) => [g.groupeCode, g.rank])).toEqual([["EPR", 1], ["RN", 2]]);
        expect(data["chart-remuneration-groupes"]?.data).toEqual([{ label: "EPR", value: 7811.18 }, { label: "RN", value: 7649.63 }]);
    });
});
