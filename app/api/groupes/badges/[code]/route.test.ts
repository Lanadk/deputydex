/**
 * @jest-environment node
 */

jest.mock("@/app/infrastructure/groupes/repositories/prisma-groupe-badges.repository", () => ({
    prismaGroupeBadgesRepository: { getBadges: jest.fn() },
}));

import { GET } from "@/app/api/groupes/badges/[code]/route";
import { prismaGroupeBadgesRepository } from "@/app/infrastructure/groupes/repositories/prisma-groupe-badges.repository";

const getBadges = prismaGroupeBadgesRepository.getBadges as jest.Mock;

const call = (code: string) => GET(new Request("http://localhost"), { params: Promise.resolve({ code }) });

const badge = (id: string, earned_on: Date | null) => ({
    badge: id, label: id, description: `règle ${id}`, shape: "etoile", earned_on, times_earned: earned_on ? 2 : null, history: null,
    threshold: 1, unit: "rank", current_value: 3, legislature: 17,
});

describe("GET /api/groupes/badges/[code]", () => {
    afterEach(() => jest.resetAllMocks());

    it("200 avec les badges, obtenus (avec leur jour) ou non", async () => {
        getBadges.mockResolvedValue([badge("hecklers", new Date("2024-10-31T00:00:00Z")), badge("full-house", null)]);

        const res = await call("RN");

        expect(getBadges).toHaveBeenCalledWith("RN");
        expect(res.status).toBe(200);
        const progress = { current: 3, target: 1, unit: "rank", legislature: 17 };
        expect(await res.json()).toEqual([
            { id: "hecklers", label: "hecklers", description: "règle hecklers", shape: "etoile", earnedOn: "2024-10-31", timesEarned: 2, history: [], progress },
            { id: "full-house", label: "full-house", description: "règle full-house", shape: "etoile", earnedOn: null, timesEarned: 0, history: [], progress },
        ]);
    });

    it("500 quand le repository échoue", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        getBadges.mockRejectedValue(new Error("DB down"));
        expect((await call("RN")).status).toBe(500);
    });
});
