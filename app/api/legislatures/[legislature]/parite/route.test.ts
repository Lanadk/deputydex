/**
 * @jest-environment node
 */

jest.mock("@/app/infrastructure/legislatures/repositories/prisma-legislature-parite.repository", () => ({
    prismaLegislaturePariteRepository: { getPariteMensuelle: jest.fn() },
}));

import { GET } from "@/app/api/legislatures/[legislature]/parite/route";
import { prismaLegislaturePariteRepository as repo } from "@/app/infrastructure/legislatures/repositories/prisma-legislature-parite.repository";

const call = (legislature: string) => GET(new Request("http://localhost"), { params: Promise.resolve({ legislature }) });

describe("GET /api/legislatures/[legislature]/parite", () => {
    beforeEach(() => jest.spyOn(console, "error").mockImplementation(() => {}));
    afterEach(() => jest.resetAllMocks());

    it("200 avec la moyenne et les points", async () => {
        (repo.getPariteMensuelle as jest.Mock).mockResolvedValue([
            { date_point: new Date("2017-06-21"), pct_femmes: 38.8, pct_femmes_moyen: 40.2, terminee: true },
        ]);

        const res = await call("15");

        expect(res.status).toBe(200);
        expect(await res.json()).toMatchObject({ isOver: true, averagePercent: 40.2 });
    });

    it("400 pour un numéro de législature invalide", async () => {
        expect((await call("abc")).status).toBe(400);
    });

    it("404 sans données", async () => {
        (repo.getPariteMensuelle as jest.Mock).mockResolvedValue([]);

        expect((await call("99")).status).toBe(404);
    });
});
