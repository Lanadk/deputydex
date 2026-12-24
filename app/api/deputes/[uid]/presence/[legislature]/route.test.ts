/**
 * @jest-environment node
 */

jest.mock("@/app/infrastructure/presence/repositories/prisma-presence-stats.repository", () => ({
    prismaPresenceStatsRepository: { getDeputeParLegislature: jest.fn() },
}));

import { GET } from "@/app/api/deputes/[uid]/presence/[legislature]/route";
import { prismaPresenceStatsRepository } from "@/app/infrastructure/presence/repositories/prisma-presence-stats.repository";

const getDepute = prismaPresenceStatsRepository.getDeputeParLegislature as jest.Mock;

function call(uid: string, legislature: string) {
    return GET(new Request("http://localhost"), { params: Promise.resolve({ uid, legislature }) });
}

describe("GET /api/deputes/[uid]/presence/[legislature]", () => {
    afterEach(() => jest.resetAllMocks());

    it("200 avec les jours attendus, les jours présents et le taux", async () => {
        getDepute.mockResolvedValue([{ jours_attendus: 98, jours_presents: 53, taux_presence: 54.1 }]);

        const res = await call("PA1", "17");

        expect(getDepute).toHaveBeenCalledWith("PA1", 17);
        expect(await res.json()).toEqual({ joursAttendus: 98, joursPresents: 53, taux: 54.1 });
    });

    it("404 sans ligne pour ce député", async () => {
        getDepute.mockResolvedValue([]);
        expect((await call("PA1", "17")).status).toBe(404);
    });

    it("500 quand le repository échoue", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        getDepute.mockRejectedValue(new Error("DB down"));
        expect((await call("PA1", "17")).status).toBe(500);
    });
});
