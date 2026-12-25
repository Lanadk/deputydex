/**
 * @jest-environment node
 */

jest.mock("@/app/domains/debats/use-cases/get-prises-de-parole.use-case", () => ({ getPrisesDeParoleUseCase: jest.fn() }));
jest.mock("@/app/infrastructure/debats/repositories/prisma-debats.repository", () => ({ prismaDebatsRepository: {} }));

import { GET } from "@/app/api/debats/[legislature]/prises-de-parole/route";
import { getPrisesDeParoleUseCase } from "@/app/domains/debats/use-cases/get-prises-de-parole.use-case";

const useCase = getPrisesDeParoleUseCase as jest.Mock;
const appel = (legislature: string, search = "") =>
    GET(new Request(`http://test/x${search}`), { params: Promise.resolve({ legislature }) });

describe("route des prises de parole", () => {
    beforeEach(() => useCase.mockResolvedValue({ success: true, ok: true, data: {} }));
    afterEach(() => jest.resetAllMocks());

    it("lit la législature, ou un type de débat", async () => {
        await appel("17");
        await appel("17", "?type=qag");

        expect(useCase.mock.calls.map((c) => c.slice(1))).toEqual([[17, "legislature"], [17, "type:qag"]]);
    });

    it("400 sur un type ou une législature inconnus", async () => {
        expect((await appel("17", "?type=zz")).status).toBe(400);
        expect((await appel("x")).status).toBe(400);
    });
});
