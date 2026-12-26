/**
 * @jest-environment node
 */

jest.mock("@/app/infrastructure/db/prisma/prisma", () => ({ prisma: { $queryRaw: jest.fn() } }));

import { prisma } from "@/app/infrastructure/db/prisma/prisma";
import { prismaDeputeRecentVotesRepository } from "@/app/infrastructure/deputes/repositories/prisma-depute-recent-votes.repository";

const queryRaw = prisma.$queryRaw as unknown as jest.Mock;

describe("prismaDeputeRecentVotesRepository.getDeputeRecentVotes", () => {
    afterEach(() => jest.resetAllMocks());

    it("lit la position recalculée du groupe, pas celle publiée", async () => {
        const rows = [{ scrutin_uid: "VTANR5L17V1", position: "pour" }];
        queryRaw.mockResolvedValue(rows);

        await expect(prismaDeputeRecentVotesRepository.getDeputeRecentVotes("PA1", 17, 5)).resolves.toEqual(rows);

        const [fragments, ...valeurs] = queryRaw.mock.calls[0];
        expect(valeurs).toEqual(["17", "PA1", 5]);
        const sql = fragments.join("?");
        expect(sql).toContain("mv_scrutins_groupes_positions");
        expect(sql).not.toContain("position_majoritaire");
    });
});
