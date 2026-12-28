import { type AppError, fromRepository } from "@/app/_shared/result-pattern/app-error";
import { err, isErr, ok, type Result } from "@/app/_shared/result-pattern/result";
import type { RawStatData } from "@/app/_shared/statistics/raw-stat-data.types";
import { statisticPage } from "@/app/api/assistant/_statistics/statistic-pages";
import type { StatisticEntity, StatisticQuery } from "@/app/domains/assistant/entities/statistic.entity";
import { type ScoreClassementDTO, THEME_GLOBAL } from "@/app/domains/deputes/dto/score-classement.dto";
import { isThemeIdValide } from "@/app/domains/deputes/score-classement";
import { getDeputeScoreUseCase } from "@/app/domains/deputes/use-cases/get-depute-score.use-case";
import { getDeputesClassementUseCase } from "@/app/domains/deputes/use-cases/get-deputes-classement.use-case";
import { getGroupesClassementUseCase } from "@/app/domains/groupes/use-cases/get-groupes-classement.use-case";
import { comparableRates } from "@/app/domains/search/use-cases/rank-presence.use-case";
import { prismaDeputeScoreRepository } from "@/app/infrastructure/deputes/repositories/prisma-depute-score.repository";
import { prismaDeputesClassementRepository } from "@/app/infrastructure/deputes/repositories/prisma-deputes-classement.repository";
import { prismaGroupesClassementRepository } from "@/app/infrastructure/groupes/repositories/prisma-groupes-classement.repository";
import { prismaPresenceRankingRepository } from "@/app/infrastructure/search/repositories/prisma-presence-ranking.repository";

type StatisticReader = (query: StatisticQuery) => Promise<Result<RawStatData, AppError>>;

const SCORE_METHODOLOGY =
    "Score d'activité sur 100 : part des députés de la législature devancés, d'après la moyenne pondérée de plusieurs thèmes. " +
    "C'est un indicateur d'activité mesurable, pas une vérité sur la qualité du travail ni sur le fond.";

const PRESENCE_LIMITS =
    "Un député assis en séance qui ne vote pas et ne parle pas n'est pas vu, et le travail en circonscription n'est pas mesuré. " +
    "Une fonction (Gouvernement, présidence) ou un congé peut expliquer un taux bas : la donnée ne le dit pas. " +
    "Les mandats de moins d'un tiers des jours de la législature sont écartés.";

export const RANKING_STATISTICS: StatisticEntity[] = [
    {
        id: "classement.deputes",
        title: "Classement des députés",
        description: "Du premier au dernier rang, sur le score global ou un thème. Les thèmes sont donnés avec le résultat.",
        methodology: SCORE_METHODOLOGY,
        allLegislatures: false,
        themed: true,
        url: "/classement",
    },
    {
        id: "classement.groupes",
        title: "Classement des groupes",
        description: "Du premier au dernier rang, sur le score global ou un thème.",
        methodology: `${SCORE_METHODOLOGY} Pour un groupe : la médiane de ses membres classés ; pas de rang sous 15 membres.`,
        allLegislatures: false,
        themed: true,
        url: "/classement",
    },
    {
        id: "classement.presence",
        title: "Tous les députés, du plus présent au moins présent",
        methodology: `Jours présents (vote personnel, prise de parole ou commission) ÷ jours attendus. ${PRESENCE_LIMITS}`,
        unit: "%",
        allLegislatures: false,
        url: statisticPage("classement.presence"),
    },
    {
        id: "classement.participation",
        title: "Tous les députés, de celui qui vote le plus à celui qui vote le moins",
        methodology:
            "Part des scrutins publics où le député a voté, parmi ceux où il pouvait voter. " +
            `Qui a présidé l'Assemblée n'est pas classé : cette fonction ne vote presque jamais. ${PRESENCE_LIMITS}`,
        unit: "%",
        allLegislatures: false,
        url: statisticPage("classement.participation"),
    },
    {
        id: "classement.score-depute",
        title: "Score d'activité d'un député et ses thèmes",
        description: "Son score, son rang et la valeur mesurée pour chaque thème.",
        methodology: SCORE_METHODOLOGY,
        subject: "deputes",
        allLegislatures: false,
        url: "/deputes",
    },
];

interface RankedLine {
    rang: number | null;
    score: number | null;
    valeur: number | null;
}

function toStat<L extends RankedLine>(ranking: ScoreClassementDTO<L>, nameOf: (line: L) => string): RawStatData {
    const themed = ranking.theme !== THEME_GLOBAL;
    const ranked = ranking.lignes.filter(({ rang }) => rang !== null);
    const themes = ranking.themes.map(({ id, label }) => `${id} (${label})`).join(", ");
    const values = themed ? `Valeurs mesurées, en ${ranking.unite}` : "Valeurs : score sur 100";
    return {
        shape: "distribution",
        items: ranked.flatMap((line) => {
            const value = themed ? line.valeur : line.score;
            return value === null ? [] : [{ label: `${line.rang}. ${nameOf(line)}`, value }];
        }),
        note: `${values}. ${ranking.lignes.length - ranked.length} non classés, faute de données suffisantes. Thèmes possibles : ${themes}.`,
    };
}

/** La législature et le thème d'un classement, ou `null` s'ils manquent ou sont mal formés. */
function readRanking({ legislature, theme = THEME_GLOBAL }: StatisticQuery) {
    return typeof legislature === "number" && isThemeIdValide(theme) ? { legislature, theme } : null;
}

const presenceReader = (measure: "presence" | "participation"): StatisticReader => async ({ legislature }) => {
    if (typeof legislature !== "number") return err("INVALID_INPUT");
    const rates = await fromRepository(() => prismaPresenceRankingRepository.getRates({ legislature }));
    if (isErr(rates)) return rates;
    const items = comparableRates(rates.data, measure)
        .flatMap((rate) => {
            const value = rate[measure];
            const name = [rate.firstName, rate.lastName].filter(Boolean).join(" ");
            return value === null ? [] : [{ label: `${name} (${rate.groupCode ?? "sans groupe"}, ${rate.uid})`, value }];
        })
        .sort((a, b) => b.value - a.value);
    return ok({ shape: "distribution", items });
};

export const RANKING_READERS: Record<string, StatisticReader> = {
    "classement.deputes": async (query) => {
        const wanted = readRanking(query);
        if (!wanted) return err("INVALID_INPUT");
        const result = await getDeputesClassementUseCase(prismaDeputesClassementRepository, wanted.legislature, wanted.theme);
        return isErr(result) ? result : ok(toStat(result.data, (line) => `${line.prenom} ${line.nom} (${line.groupeCode ?? "sans groupe"}, ${line.uid})`));
    },
    "classement.groupes": async (query) => {
        const wanted = readRanking(query);
        if (!wanted) return err("INVALID_INPUT");
        const result = await getGroupesClassementUseCase(prismaGroupesClassementRepository, wanted.legislature, wanted.theme);
        return isErr(result) ? result : ok(toStat(result.data, (line) => `${line.label} (${line.code})`));
    },
    "classement.presence": presenceReader("presence"),
    "classement.participation": presenceReader("participation"),
    "classement.score-depute": async ({ legislature, subjectId }) => {
        if (typeof legislature !== "number" || !subjectId) return err("INVALID_INPUT");
        const result = await getDeputeScoreUseCase(prismaDeputeScoreRepository, subjectId, legislature);
        if (isErr(result)) return result;
        const { score, rang, effectif, composantes } = result.data;
        if (score === null) return err("NOT_FOUND");
        return ok({
            shape: "multi-series",
            note: `Score global ${score} sur 100, rang ${rang ?? "non classé"} sur ${effectif ?? "?"}.`,
            series: [
                { name: "Score global", items: [{ label: "score sur 100", value: score }, ...(rang === null ? [] : [{ label: `rang sur ${effectif ?? "?"}`, value: rang }])] },
                ...composantes.filter((theme) => theme.score !== null).map((theme) => ({
                    name: theme.label,
                    items: [
                        { label: "score sur 100", value: theme.score ?? 0 },
                        ...(theme.rang === null ? [] : [{ label: `rang sur ${theme.effectif}`, value: theme.rang }]),
                        ...(theme.valeur === null ? [] : [{ label: `valeur (${theme.unite})`, value: theme.valeur }]),
                    ],
                })),
            ],
        });
    },
};
