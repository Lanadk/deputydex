jest.mock("@/app/(ui)/gateways/remuneration/remuneration.gateway", () => ({
    remunerationGateway: { getAssembleeRemuneration: jest.fn(), getGroupesRemuneration: jest.fn(), getDeputesRemuneration: jest.fn() },
}));

import {
    buildAssembleeRecit,
    buildGroupesRecit,
    REMUNERATION_DEPUTES_SECTIONS,
    sessionsChart,
} from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/remuneration-deputes.sections";
import { remunerationGateway } from "@/app/(ui)/gateways/remuneration/remuneration.gateway";
import { AssembleeRemunerationDTO, GroupeRemunerationDTO } from "@/app/domains/remuneration/dto/remuneration.dto";
import { ParagraphItem } from "@/app/(ui)/component-library/template/sections/block-section/block-section-renderer";

const texte = (item: ParagraphItem) => ("content" in item ? item.content : "");

const groupe = (groupeCode: string, brutMensuelMoyen: number, retenueMensuelleMoyenne: number): GroupeRemunerationDTO => ({
    groupeCode, groupeLabel: `Groupe ${groupeCode}`, nbDeputes: 10, brutMensuelMoyen, indemnitesSpecialesMensuellesMoyennes: 100,
    retenueMensuelleMoyenne, nbDeputesAvecRetenue: 2, brutTotal: 0, retenuesTotal: 0,
});

const ASSEMBLEE: AssembleeRemunerationDTO = {
    legislature: 17, nbDeputes: 655, brutTotal: 127949502.91, indemnitesSpecialesTotal: 1374486.84, retenuesTotal: 247714.97,
    brutMensuelMoyen: 7705.24, retenueMensuelleMoyenne: 14.92, brutMensuelMin: 6965.16, brutMensuelMedian: 7637.39, brutMensuelMax: 15249.68,
    nbDeputesAvecRetenue: 130, nbDeputesAvecFonction: 52,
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

    it("classement des groupes : rang dans l'ordre du use-case", async () => {
        (remunerationGateway.getGroupesRemuneration as jest.Mock).mockResolvedValue([groupe("EPR", 7811.18, 1), groupe("RN", 7649.63, 2)]);
        const section = REMUNERATION_DEPUTES_SECTIONS.find((s) => s.id === "remuneration-groupes")!;

        const data = (await section.gatewayFn!({ legislature: 17 })) as unknown as Record<string, any>;

        expect(data["table-remuneration-groupes"].map((g: { groupeCode: string; rank: number }) => [g.groupeCode, g.rank])).toEqual([["EPR", 1], ["RN", 2]]);
        expect(data["chart-remuneration-groupes"].data).toEqual([{ label: "EPR", value: 7811.18 }, { label: "RN", value: 7649.63 }]);
    });
});
