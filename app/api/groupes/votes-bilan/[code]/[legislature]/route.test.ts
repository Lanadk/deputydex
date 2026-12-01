/**
 * @jest-environment node
 */

jest.mock("@/app/infrastructure/groupes/repositories/prisma-groupe-votes-bilan.repository", () => ({
    prismaGroupeVotesBilanRepository: { getBilan: jest.fn(), getBilanParGroupe: jest.fn() },
}));

import { GET } from "@/app/api/groupes/votes-bilan/[code]/[legislature]/route";
import { prismaGroupeVotesBilanRepository } from "@/app/infrastructure/groupes/repositories/prisma-groupe-votes-bilan.repository";

const getBilan = prismaGroupeVotesBilanRepository.getBilan as jest.Mock;

function call(code: string, legislature: string) {
    return GET(new Request("http://localhost"), { params: Promise.resolve({ code, legislature }) });
}

describe("GET /api/groupes/votes-bilan/[code]/[legislature]", () => {
    afterEach(() => jest.resetAllMocks());

    it("200 avec le bilan du groupe", async () => {
        getBilan.mockResolvedValue({
            groupe_code: "SOC", groupe_label: "Socialistes", nb_scrutins: 10, nb_scrutins_participes: 8,
            nb_pour: 5, nb_contre: 4, nb_abstentions: 3, nb_non_votants: 0, nb_absents: 20,
        });

        const res = await call("SOC", "17");

        expect(getBilan).toHaveBeenCalledWith("SOC", 17);
        expect(res.status).toBe(200);
        expect(await res.json()).toEqual({
            groupeCode: "SOC", groupeLabel: "Socialistes", nbScrutins: 10, nbScrutinsParticipes: 8,
            pour: 5, contre: 4, abstention: 3, nonVotant: 0, absent: 20,
        });
    });

    it("404 quand le groupe n'a pas de ligne", async () => {
        getBilan.mockResolvedValue(null);
        expect((await call("XYZ", "17")).status).toBe(404);
    });

    it("400 quand la législature n'est pas un nombre", async () => {
        expect((await call("SOC", "abc")).status).toBe(400);
        expect(getBilan).not.toHaveBeenCalled();
    });

    it("500 quand le repository échoue", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        getBilan.mockRejectedValue(new Error("DB down"));
        expect((await call("SOC", "17")).status).toBe(500);
    });
});
