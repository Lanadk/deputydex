/** @jest-environment node */
import { RANKING_READERS } from "@/app/api/assistant/_statistics/ranking-statistics";
import { siteStatisticRepository } from "@/app/api/assistant/_statistics/site-statistics";
import { STAT_HANDLERS } from "@/app/api/statistics/_handlers/stat-handlers.registry";

jest.mock("@/app/infrastructure/db/prisma/prisma", () => ({ prisma: {} }));

const statistics = siteStatisticRepository.list();

it("propose chaque statistique une seule fois", () => {
    expect(new Set(statistics.map(({ id }) => id)).size).toBe(statistics.length);
});

it("ne propose que des statistiques que le serveur sait calculer", () => {
    const served = Object.entries(STAT_HANDLERS).flatMap(([domain, handlers]) => Object.keys(handlers).map((slug) => `${domain}.${slug}`));
    const orphans = statistics.filter(({ id }) => !served.includes(id) && !(id in RANKING_READERS)).map(({ id }) => id);

    expect(orphans).toEqual([]);
});

it("dit qu'une statistique inconnue n'existe pas", async () => {
    expect(await siteStatisticRepository.read("groupes.inconnue", {})).toEqual({ success: false, error: "NOT_FOUND" });
});

it.each(["classement.presence", "classement.deputes", "classement.groupes", "classement.score-depute"])("demande la législature pour %s", async (id) => {
    expect(await siteStatisticRepository.read(id, {})).toEqual({ success: false, error: "INVALID_INPUT" });
});
