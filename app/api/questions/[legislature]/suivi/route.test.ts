/**
 * @jest-environment node
 */

jest.mock("@/app/infrastructure/db/prisma/prisma", () => ({ prisma: { $queryRaw: jest.fn() } }));

import { GET } from "@/app/api/questions/[legislature]/suivi/route";
import { prisma } from "@/app/infrastructure/db/prisma/prisma";

const queryRaw = prisma.$queryRaw as jest.Mock;
const appel = (legislature: string) => GET(new Request("http://test/x"), { params: Promise.resolve({ legislature }) });

describe("GET /api/questions/[legislature]/suivi", () => {
    beforeEach(() => jest.spyOn(console, "error").mockImplementation(() => {}));
    afterEach(() => jest.resetAllMocks());

    it("rend les réponses et les ministères lus dans les vues", async () => {
        queryRaw
            .mockResolvedValueOnce([{
                date_reference: new Date("2026-12-01"), nb_qe: 10, nb_repondues: 4, nb_en_attente: 5, nb_closes: 1,
                nb_attente_2_mois: 2, delai_median_jours: 80, nb_delai_1_mois: 1, nb_delai_2_mois: 1,
                nb_delai_4_mois: 1, nb_delai_6_mois: 1, nb_delai_12_mois: 0, nb_delai_plus: 0,
            }])
            .mockResolvedValueOnce([{
                ministere: "Justice", nb_questions: 3, nb_repondues: 1, taux_reponse: 33.3, delai_median_jours: null,
                premiere_question: null, derniere_question: new Date("2026-11-30"),
            }]);

        const res = await appel("17");

        expect(res.status).toBe(200);
        expect(await res.json()).toMatchObject({
            reponses: { dateReference: "2026-12-01", ecrites: 10, delais: { unMois: 1 } },
            ministeres: [{ ministere: "Justice", premiereQuestion: null, derniereQuestion: "2026-11-30" }],
        });
    });

    it("rend un suivi vide sans question écrite", async () => {
        queryRaw.mockResolvedValue([]);

        expect(await (await appel("16")).json()).toMatchObject({ reponses: null, ministeres: [] });
    });

    it("400 sur une législature invalide, 500 si la base échoue", async () => {
        expect((await appel("x")).status).toBe(400);
        queryRaw.mockRejectedValue(new Error("panne"));
        expect((await appel("15")).status).toBe(500);
    });
});
