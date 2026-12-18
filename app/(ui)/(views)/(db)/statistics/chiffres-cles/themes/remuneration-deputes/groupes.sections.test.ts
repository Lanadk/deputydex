jest.mock("@/app/(ui)/gateways/remuneration/remuneration.gateway", () => ({
    remunerationGateway: { getAssembleeRemuneration: jest.fn(), getGroupesRemuneration: jest.fn(), getDeputesRemuneration: jest.fn() },
}));

import { buildGroupesRecit } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/remuneration-deputes/groupes.sections";
import { REMUNERATION_DEPUTES_SECTIONS } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/remuneration-deputes/config";
import { remunerationGateway } from "@/app/(ui)/gateways/remuneration/remuneration.gateway";
import { GroupeRemunerationDTO } from "@/app/domains/remuneration/dto/remuneration.dto";
import type { ParagraphItem } from "@/app/(ui)/section-engine";

const texte = (item: ParagraphItem) => ("content" in item ? item.content : "");

const groupe = (groupeCode: string, brutMensuelMoyen: number, retenueMensuelleMoyenne: number): GroupeRemunerationDTO => ({
    groupeCode, groupeLabel: `Groupe ${groupeCode}`, nbDeputes: 10, brutMensuelMoyen, indemnitesSpecialesMensuellesMoyennes: 100,
    retenueMensuelleMoyenne, nbDeputesAvecRetenue: 2, brutTotal: 0, retenuesTotal: 0,
});

describe("Chiffres clés — rémunération des député·es", () => {
    it("récit des groupes : le mieux payé, le moins bien payé, le plus de retenues", () => {
        const items = buildGroupesRecit({ legislature: 17, groupes: [groupe("EPR", 7811.18, 12.7), groupe("RN", 7649.63, 2.44), groupe("GDR", 7613.9, 88.43)] }).map(texte);
        expect(items[0]).toMatch(/^Groupe EPR est le groupe dont les député·es touchent le plus/);
        expect(items[1]).toMatch(/^À l'autre bout, Groupe GDR/);
        expect(items[2]).toMatch(/^Les retenues pèsent le plus chez Groupe GDR/);
        expect(buildGroupesRecit({ legislature: 17, groupes: [] })).toEqual([{ type: "text", content: "Données indisponibles pour l'instant." }]);
    });

    it("classement des groupes : rang dans l'ordre du use-case", async () => {
        (remunerationGateway.getGroupesRemuneration as jest.Mock).mockResolvedValue([groupe("EPR", 7811.18, 1), groupe("RN", 7649.63, 2)]);
        const section = REMUNERATION_DEPUTES_SECTIONS.find((s) => s.id === "remuneration-groupes")!;

        const data = (await section.gatewayFn!({ legislature: 17 })) as unknown as Record<string, { data: unknown }>;

        expect((data["table-remuneration-groupes"] as unknown as { groupeCode: string; rank: number }[]).map((g) => [g.groupeCode, g.rank])).toEqual([["EPR", 1], ["RN", 2]]);
        expect(data["chart-remuneration-groupes"]?.data).toEqual([{ label: "EPR", value: 7811.18 }, { label: "RN", value: 7649.63 }]);
    });
});
