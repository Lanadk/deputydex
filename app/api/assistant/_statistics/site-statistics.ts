import { ACTEURS_STATS } from "@/app/(ui)/_shared/statistics/catalog/domains/acteurs/registry";
import { GROUPES_STATS } from "@/app/(ui)/_shared/statistics/catalog/domains/groupes/registry";
import { LEGISLATURES_STATS } from "@/app/(ui)/_shared/statistics/catalog/domains/legislatures/registry";
import { SCRUTINS_STATS } from "@/app/(ui)/_shared/statistics/catalog/domains/scrutins/registry";
import { VOTES_STATS } from "@/app/(ui)/_shared/statistics/catalog/domains/votes/registry";
import type { StatDefinition } from "@/app/(ui)/_shared/statistics/catalog/stat-definition.types";
import { cachedResult } from "@/app/_shared/cache/cached-response";
import { err } from "@/app/_shared/result-pattern/result";
import { STAT_HANDLERS } from "@/app/api/statistics/_handlers/stat-handlers.registry";
import { RANKING_READERS, RANKING_STATISTICS } from "@/app/api/assistant/_statistics/ranking-statistics";
import { statisticPage, statisticSection } from "@/app/api/assistant/_statistics/statistic-pages";
import type { StatisticEntity } from "@/app/domains/assistant/entities/statistic.entity";
import type { IStatisticRepository } from "@/app/domains/assistant/repositories/IStatisticRepository";

/** La présence moyenne est au catalogue sous deux domaines, avec les mêmes chiffres : elle n'est proposée qu'une fois. */
const DEFINITIONS = [...ACTEURS_STATS, ...GROUPES_STATS, ...LEGISLATURES_STATS, ...SCRUTINS_STATS, ...VOTES_STATS].filter(
    ({ domain, slug }) => !(domain === "legislatures" && slug.startsWith("presence-moyenne")),
);

/** Leur calcul couvre toujours toutes les législatures, quelle que soit celle demandée. */
const EVERY_LEGISLATURE = new Set(["acteurs.mandats", "legislatures.parite", "legislatures.presence", "scrutins.participation"]);

const SUBJECTS = { acteurs: "deputes", groupes: "groupes" } as const;

function toStatistic({ id, domain, scope, title, description, methodology, unit, allLegislatures }: StatDefinition): StatisticEntity {
    const subject = scope === "entity" && (domain === "acteurs" || domain === "groupes") ? SUBJECTS[domain] : undefined;
    return { id, title, description, methodology, unit, subject, section: subject && statisticSection(id), allLegislatures: allLegislatures ?? false, everyLegislature: EVERY_LEGISLATURE.has(id), url: subject ? `/${subject}` : statisticPage(id) };
}

const STATISTICS = [...DEFINITIONS.map(toStatistic), ...RANKING_STATISTICS];

/** Toutes les statistiques du site : celles du catalogue, avec leurs handlers, puis les classements. */
export const siteStatisticRepository: IStatisticRepository = {
    list: () => STATISTICS,
    async read(id, query) {
        const ranking = RANKING_READERS[id];
        if (ranking) return cachedResult(() => ranking(query), ["assistant-stat", id, JSON.stringify(query)]);

        const definition = DEFINITIONS.find((candidate) => candidate.id === id);
        const handler = definition && STAT_HANDLERS[definition.domain]?.[definition.slug];
        if (!handler) return err("NOT_FOUND");
        const { legislature, subjectId: entityId } = query;
        return cachedResult(() => handler({ entityId, filters: { legislature } }), ["assistant-stat", id, JSON.stringify(query)]);
    },
};
