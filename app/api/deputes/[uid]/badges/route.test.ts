/**
 * @jest-environment node
 */

jest.mock("@/app/infrastructure/deputes/repositories/prisma-depute-badges.repository", () => ({
    prismaDeputeBadgesRepository: { getBadges: jest.fn() },
}));

import { GET } from "@/app/api/deputes/[uid]/badges/route";
import { prismaDeputeBadgesRepository } from "@/app/infrastructure/deputes/repositories/prisma-depute-badges.repository";

const getBadges = prismaDeputeBadgesRepository.getBadges as jest.Mock;

const call = (uid: string) => GET(new Request("http://localhost"), { params: Promise.resolve({ uid }) });

const badge = (id: string, earned_on: Date | null) => ({
    badge: id, label: id, description: `règle ${id}`, shape: "etoile", earned_on, times_earned: earned_on ? 2 : null, history: null,
    threshold: 3, unit: "count", current_value: 1, legislature: null,
});

describe("GET /api/deputes/[uid]/badges", () => {
    afterEach(() => jest.resetAllMocks());

    it("200 avec les badges, obtenus (avec leur jour) ou non", async () => {
        getBadges.mockResolvedValue([badge("writer", new Date("2024-10-03T00:00:00Z")), badge("veteran", null)]);

        const res = await call("PA1");

        expect(getBadges).toHaveBeenCalledWith("PA1");
        expect(res.status).toBe(200);
        const progress = { current: 1, target: 3, unit: "count", legislature: null };
        expect(await res.json()).toEqual([
            { id: "writer", label: "writer", description: "règle writer", shape: "etoile", earnedOn: "2024-10-03", timesEarned: 2, history: [], progress },
            { id: "veteran", label: "veteran", description: "règle veteran", shape: "etoile", earnedOn: null, timesEarned: 0, history: [], progress },
        ]);
    });

    it("500 quand le repository échoue", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        getBadges.mockRejectedValue(new Error("DB down"));
        expect((await call("PA1")).status).toBe(500);
    });
});
