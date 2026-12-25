/**
 * @jest-environment node
 */

jest.mock("@/app/domains/debats/use-cases/get-prises-de-parole.use-case", () => ({ getPrisesDeParoleUseCase: jest.fn() }));
jest.mock("@/app/infrastructure/debats/repositories/prisma-debats.repository", () => ({ prismaDebatsRepository: {} }));

import { PAROLES_STAT_HANDLERS } from "@/app/api/statistics/_handlers/paroles.handlers";
import { getPrisesDeParoleUseCase } from "@/app/domains/debats/use-cases/get-prises-de-parole.use-case";

const mesures = { camp: "gouvernement", prisesDeParole: 2, mots: 10, tempsSecondes: 3600 };

describe("statistiques de prise de parole", () => {
    beforeEach(() => (getPrisesDeParoleUseCase as jest.Mock).mockResolvedValue({
        success: true, ok: true,
        data: { camps: [{ ...mesures, orateurs: 1 }], orateurs: [{ ...mesures, key: "PA1", acteurUid: "PA1", nom: "Anne" }] },
    }));
    afterEach(() => jest.resetAllMocks());

    it.each(Object.keys(PAROLES_STAT_HANDLERS))("%s rend une répartition", async (id) => {
        const result = await PAROLES_STAT_HANDLERS[id]!({ filters: { legislature: "17" } } as never);

        expect(result).toMatchObject({ data: { shape: "distribution", items: [{ value: expect.any(Number) }] } });
    });
});
