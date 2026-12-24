/**
 * @jest-environment node
 */

jest.mock("@/app/infrastructure/db/prisma/prisma", () => ({ prisma: { $queryRaw: jest.fn() } }));

import { GET } from "@/app/api/amendements/[legislature]/route";
import { prisma } from "@/app/infrastructure/db/prisma/prisma";

const queryRaw = prisma.$queryRaw as jest.Mock;
const appel = (legislature: string) => GET(new Request("http://test/x"), { params: Promise.resolve({ legislature }) });

const issues = {
    nb_deposes: 2, nb_adoptes: 1, nb_rejetes: 1, nb_tombes: 0, nb_non_soutenus: 0, nb_retires: 0, nb_irrecevables: 0,
    nb_en_cours: 0, taux_adoption: 50,
};

describe("GET /api/amendements/[legislature]", () => {
    beforeEach(() => jest.spyOn(console, "error").mockImplementation(() => {}));
    afterEach(() => jest.resetAllMocks());

    it("rend les amendements lus dans les vues", async () => {
        queryRaw
            .mockResolvedValueOnce([{
                ...issues, nb_par_deputes: 1, nb_par_rapporteurs: 1, nb_par_gouvernement: 0,
                taux_adoption_deputes: 0, taux_adoption_rapporteurs: 100, taux_adoption_gouvernement: 0,
            }])
            .mockResolvedValueOnce([{ ...issues, groupe_uid: "PO1", groupe_code: "SOC", en_rapporteur: false }])
            .mockResolvedValueOnce([{ ...issues, uid: "PA1", prenom: "A", nom: "Un", groupe_code: "SOC", en_rapporteur: true }])
            .mockResolvedValueOnce([{ ...issues, dossier_uid: "D1", dossier_titre: "Budget" }])
            .mockResolvedValueOnce([{ groupe_code: "SOC", cosignataire_code: "ECOS", nb_amendements: 1, part: 50 }]);

        const res = await appel("17");

        expect(res.status).toBe(200);
        expect(await res.json()).toMatchObject({
            total: { deposes: 2, tauxAdoptionRapporteurs: 100 },
            groupes: { enSonNom: [{ groupeCode: "SOC" }], rapporteurs: [] },
            deputes: { enSonNom: [], rapporteurs: [{ uid: "PA1" }] },
            dossiers: [{ dossierUid: "D1", titre: "Budget" }],
            cosignatures: [{ cosignataireCode: "ECOS", part: 50 }],
        });
    });

    it("400 sur une législature invalide, 500 si la base échoue", async () => {
        expect((await appel("x")).status).toBe(400);
        queryRaw.mockRejectedValue(new Error("panne"));
        expect((await appel("15")).status).toBe(500);
    });
});
