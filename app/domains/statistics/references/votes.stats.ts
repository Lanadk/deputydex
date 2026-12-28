import { defineStat } from "@/app/domains/statistics/define-stat";
import { StatDescriptor } from "@/app/domains/statistics/stat-descriptor.types";

// Premier backend réel pour "votes" (IVotesStatsRepository), branché sur
// scrutins_agregats — voir STAT_HANDLERS dans
// app/api/statistics/[domain]/[statId]/route.ts.
export const VOTES_STATS: StatDescriptor[] = [
    defineStat("votes", "positions", {
        scope: "aggregate",
        title: "Répartition des positions de vote",
        category: "Positions de vote",
        keywords: ["votes", "pour", "contre", "abstention"],
        description: "Montre comment se répartissent les votes exprimés à l'Assemblée entre \"pour\", \"contre\", abstentions et non-votants, pour la législature choisie.",
        methodology: "Répartition de l'ensemble des votes individuels par position (pour / contre / abstention / non-votant), sur la législature sélectionnée.",
        dataShape: "distribution",
        unit: "votes",
    }),
    defineStat("votes", "total", {
        scope: "aggregate",
        title: "Nombre cumulé de votes",
        category: "Positions de vote",
        keywords: ["votes", "total", "cumul", "volume"],
        description: "Le cumul de tous les votes individuels des député·es (pour, contre, abstention et non-votant confondus) sur la législature — pas le nombre de scrutins.",
        methodology: "Somme des positions de vote enregistrées sur l'ensemble des scrutins de la législature sélectionnée ; toutes législatures confondues si aucune législature n'est précisée.",
        dataShape: "scalar",
        unit: "votes",
    }),
];
