/**
 * @jest-environment node
 */

jest.mock("@/app/domains/amendements/use-cases/get-amendements.use-case", () => ({
    ...jest.requireActual("@/app/domains/amendements/use-cases/get-amendements.use-case"),
    getAmendementsUseCase: jest.fn(),
}));
jest.mock("@/app/infrastructure/amendements/repositories/prisma-amendements.repository", () => ({ prismaAmendementsRepository: {} }));

import { AMENDEMENTS_STAT_HANDLERS } from "@/app/api/statistics/_handlers/amendements.handlers";
import { getAmendementsUseCase } from "@/app/domains/amendements/use-cases/get-amendements.use-case";

const ligne = { deposes: 4, adoptes: 1, rejetes: 0, tombes: 0, nonSoutenus: 0, retires: 0, irrecevables: 0, enCours: 0, tauxAdoption: 25 };
const groupe = { ...ligne, groupeUid: "PO1", groupeCode: "SOC" };
const depute = { ...ligne, uid: "PA1", prenom: "A", nom: "Un", groupeCode: "SOC" };

describe("statistiques des amendements", () => {
    beforeEach(() => {
        (getAmendementsUseCase as jest.Mock).mockResolvedValue({
            success: true, ok: true,
            data: {
                total: { ...ligne, tauxAdoptionDeputes: 12, tauxAdoptionRapporteurs: 60, tauxAdoptionGouvernement: 55 },
                groupes: { enSonNom: [groupe, { ...groupe, groupeCode: "RN", tauxAdoption: 40 }], rapporteurs: [groupe] },
                deputes: { enSonNom: [depute], rapporteurs: [depute] },
                dossiers: [{ ...ligne, dossierUid: "D1", titre: null }],
                cosignatures: [{ groupeCode: "SOC", cosignataireCode: "ECOS", amendements: 2, part: 10 }],
            },
        });
    });
    afterEach(() => jest.resetAllMocks());

    it.each(Object.keys(AMENDEMENTS_STAT_HANDLERS))("%s rend une répartition", async (id) => {
        const result = await AMENDEMENTS_STAT_HANDLERS[id]!({ filters: { legislature: "17" } } as never);

        expect(result).toMatchObject({ data: { shape: "distribution", items: expect.arrayContaining([expect.anything()]) } });
    });

    it("garde l'ordre des groupes et lit la mesure demandée", async () => {
        const result = await AMENDEMENTS_STAT_HANDLERS["amendements-groupes-adoption"]!({ filters: { legislature: "17" } } as never);

        expect(result).toMatchObject({ data: { items: [{ label: "SOC", value: 25 }, { label: "RN", value: 40 }] } });
    });

    it("exigent une législature", async () => {
        expect(await AMENDEMENTS_STAT_HANDLERS["amendements-issues"]!({ filters: {} } as never)).toMatchObject({ error: "INVALID_INPUT" });
    });
});
