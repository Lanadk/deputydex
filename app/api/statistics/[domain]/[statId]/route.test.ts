/**
 * @jest-environment node
 */

jest.mock("@/app/infrastructure/acteurs/repositories/prisma-acteurs-stats.repository", () => ({
    prismaActeursStatsRepository: { getAgeDistribution: jest.fn() },
}));
// `route.ts` -> `stat-handlers.registry.ts` importe SANS condition les
// handlers des 5 domaines (voir stat-handlers.registry.ts), qui importent
// chacun leur repository Prisma réel au chargement du module — même si ce
// fichier ne teste que le domaine "acteurs". Sans ces mocks, charger ce test
// force la résolution du client Prisma généré (`../generated/prisma`,
// gitignored) même quand il n'a jamais été généré (`prisma generate`) —
// exactement ce qui casse la CI sur un checkout propre (le job `test` ne
// génère pas le client, seul `build` le fait). Les autres domaines n'ont pas
// besoin d'être exercés ici, juste de ne jamais toucher au vrai module.
jest.mock("@/app/infrastructure/groupes/repositories/prisma-groupes-stats.repository", () => ({
    prismaGroupesStatsRepository: {},
}));
jest.mock("@/app/infrastructure/groupes/repositories/prisma-groupe-votes-bilan.repository", () => ({
    prismaGroupeVotesBilanRepository: { getBilan: jest.fn(), getBilanParGroupe: jest.fn() },
}));
jest.mock("@/app/infrastructure/votes/repositories/prisma-votes-stats.repository", () => ({
    prismaVotesStatsRepository: {},
}));
jest.mock("@/app/infrastructure/scrutins/repositories/prisma-scrutins-stats.repository", () => ({
    prismaScrutinsStatsRepository: {},
}));
jest.mock("@/app/infrastructure/legislatures/repositories/prisma-legislatures-stats.repository", () => ({
    prismaLegislaturesStatsRepository: {},
}));

import { GET } from "@/app/api/statistics/[domain]/[statId]/route";
import { prismaActeursStatsRepository } from "@/app/infrastructure/acteurs/repositories/prisma-acteurs-stats.repository";
import { prismaGroupeVotesBilanRepository } from "@/app/infrastructure/groupes/repositories/prisma-groupe-votes-bilan.repository";

const getAgeDistribution = prismaActeursStatsRepository.getAgeDistribution as jest.Mock;
const getBilan = prismaGroupeVotesBilanRepository.getBilan as jest.Mock;
const getBilanParGroupe = prismaGroupeVotesBilanRepository.getBilanParGroupe as jest.Mock;

const ligneBilan = (groupe_code: string, nb_scrutins_participes: number) => ({
    groupe_code, groupe_label: groupe_code, nb_scrutins: 100, nb_scrutins_participes,
    nb_pour: 5, nb_contre: 4, nb_abstentions: 3, nb_non_votants: 2, nb_absents: 1,
});
const POSITIONS = [
    { label: "Pour", value: 5 },
    { label: "Contre", value: 4 },
    { label: "Abstention", value: 3 },
    { label: "Non-votant", value: 2 },
    { label: "Absent", value: 1 },
];

function call(domain: string, statId: string, search = "") {
    return GET(new Request(`http://localhost${search}`), { params: Promise.resolve({ domain, statId }) });
}

describe("GET /api/statistics/[domain]/[statId]", () => {
    afterEach(() => jest.resetAllMocks());

    it("returns 200 with the RawStatData for a known stat", async () => {
        getAgeDistribution.mockResolvedValue([{ tranche_age: "<30", nb_acteurs: 12 }]);

        const res = await call("acteurs", "age-distribution");

        expect(res.status).toBe(200);
        expect(await res.json()).toEqual({
            shape: "distribution",
            items: [{ label: "<30", value: 12 }],
        });
    });

    it("returns 404 for an unknown domain", async () => {
        const res = await call("unknown-domain", "age-distribution");

        expect(res.status).toBe(404);
    });

    it("returns 404 for an unknown statId within a known domain", async () => {
        const res = await call("acteurs", "unknown-stat");

        expect(res.status).toBe(404);
    });

    it("returns 400 when 'filters' is not valid JSON", async () => {
        const res = await call("acteurs", "age-distribution", "?filters=pas-du-json");

        expect(res.status).toBe(400);
        expect(getAgeDistribution).not.toHaveBeenCalled();
    });

    it("returns 400 when a parameter required by the stat is missing (professions without legislature)", async () => {
        const res = await call("acteurs", "professions");

        expect(res.status).toBe(400);
        expect(await res.json()).toEqual({
            error: "INVALID_INPUT",
            message: "Paramètre requis absent pour la stat acteurs/professions",
        });
    });

    it("returns 500 when the repository throws", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});
        getAgeDistribution.mockRejectedValue(new Error("DB down"));

        const res = await call("acteurs", "age-distribution");

        expect(res.status).toBe(500);
    });
});

describe("GET /api/statistics/groupes — bilan des votes", () => {
    afterEach(() => jest.resetAllMocks());
    const leg17 = `?filters=${encodeURIComponent(JSON.stringify({ legislature: 17 }))}`;

    it("bilan-votes : une série par groupe (gauche → droite), les cinq positions en nombres", async () => {
        getBilanParGroupe.mockResolvedValue([ligneBilan("RN", 90), ligneBilan("SOC", 80)]);

        const res = await call("groupes", "bilan-votes", leg17);

        expect(getBilanParGroupe).toHaveBeenCalledWith(17);
        expect(await res.json()).toEqual({
            shape: "multi-series",
            series: [{ name: "SOC", items: POSITIONS }, { name: "RN", items: POSITIONS }],
        });
    });

    it("presents-absents : présents (exprimés + non-votants) et absents, en nombres puis en % ; 400 sans législature", async () => {
        getBilanParGroupe.mockResolvedValue([ligneBilan("SOC", 80)]);

        expect(await (await call("groupes", "presents-absents", leg17)).json()).toEqual({
            shape: "multi-series",
            series: [{ name: "SOC", items: [{ label: "Présents", value: 14 }, { label: "Absents", value: 1 }] }],
        });
        expect(await (await call("groupes", "presents-absents-pct", leg17)).json()).toEqual({
            shape: "multi-series",
            series: [{ name: "SOC", items: [{ label: "Présents", value: 93.3 }, { label: "Absents", value: 6.7 }] }],
        });
        expect((await call("groupes", "presents-absents")).status).toBe(400);
    });

    it("scrutins-participes : un item par groupe", async () => {
        getBilanParGroupe.mockResolvedValue([ligneBilan("RN", 90), ligneBilan("SOC", 80)]);

        const res = await call("groupes", "scrutins-participes", leg17);

        expect(await res.json()).toEqual({ shape: "distribution", items: [{ label: "SOC", value: 80 }, { label: "RN", value: 90 }] });
    });

    it("bilan-votes-groupe : les cinq positions du groupe choisi ; 400 sans groupe", async () => {
        getBilan.mockResolvedValue(ligneBilan("SOC", 80));

        const res = await call("groupes", "bilan-votes-groupe", `${leg17}&entityId=SOC`);

        expect(getBilan).toHaveBeenCalledWith("SOC", 17);
        expect(await res.json()).toEqual({ shape: "distribution", items: POSITIONS });
        expect((await call("groupes", "bilan-votes-groupe", leg17)).status).toBe(400);
    });
});
