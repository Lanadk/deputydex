import {
    DEPUTE,
    GROUPE,
    GROUPES,
    ASSEMBLEE,
    SCRUTIN,
    type ListeDuTheme,
} from "@/app/(ui)/components/methodologie/a-venir/commun";

export const LISTE_VOTES: ListeDuTheme = {
    [DEPUTE]: [
        ["Votes exprimés", "depute:kpi-vote-total"],
        ["Participation aux votes, délégations comprises", "depute:kpi-vote-participation"],
        ["Votes rebelles", "depute:kpi-vote-rebel"],
    ],
    [GROUPE]: [
        ["Scrutins auxquels le groupe a pris part", "groupe:kpi-bilan-scrutins-participes", "groupe:kpi-groupe-nb-scrutins-legislature", "groupes.scrutins-participes"],
        ["Positions au total", "groupe:kpi-bilan-total"],
        ["Votes exprimés par le groupe", "groupe:kpi-bilan-exprimes"],
        ["Absences du groupe", "groupe:kpi-bilan-absent"],
        ["Votes pour", "groupe:kpi-bilan-pour"],
        ["Votes contre", "groupe:kpi-bilan-contre"],
        ["Abstentions", "groupe:kpi-bilan-abstention"],
        ["Non-votants", "groupe:kpi-bilan-non-votant"],
        ["Bilan des votes du groupe", "groupe:chart-bilan-votes-groupe", "groupes.bilan-votes-groupe"],
        ["Participation du groupe aux votes", "groupe:kpi-groupe-average-scrutin-presence-legislature"],
        ["Participation du groupe durant la législature", "groupe:chart-evolution-participation-legislature", "groupes.participation-evolution"],
    ],
    [GROUPES]: [
        ["Bilan des votes par groupe", "stats:chart-bilan-votes-groupes", "stats:table-bilan-votes-groupes", "groupes.bilan-votes"],
        ["Présents et absents par groupe", "stats:chart-bilan-presents-absents-groupes", "stats:chart-bilan-presents-absents-groupes-pct",
            "groupes.presents-absents", "groupes.presents-absents-pct"],
        ["Votes exprimés et non-votants par groupe", "stats:chart-bilan-votes-exprimes-groupes"],
        ["Répartition pour, contre, abstention par groupe", "stats:chart-positions-vote-groupes", "groupes.positions-de-vote"],
        ["Classement des groupes par participation", "stats:table-participation-groupes", "stats:card-groupes-participation-extremes", "groupes.participation"],
        ["Participation par groupe, évolution", "stats:entity-chart-participation-groupe", "groupes.participation-evolution-groupes"],
        ["Classement des groupes par taux d'expression", "stats:table-expression-votes-groupes", "stats:card-groupes-expression-extremes", "groupes.expression-votes"],
    ],
    [ASSEMBLEE]: [
        ["Nombre de scrutins", "stats:kpi-scrutins-total-legislature", "scrutins.total"],
        ["Votes cumulés", "stats:kpi-votes-total-legislature", "votes.total"],
        ["Répartition des positions de vote", "votes.positions"],
        ["Participation aux scrutins, toutes législatures", "stats:chart-participation-evolution-assemblee", "scrutins.participation"],
    ],
    [SCRUTIN]: [
        ["Votants", "scrutin:kpi-scrutin-votants"],
        ["Suffrages exprimés", "scrutin:kpi-scrutin-exprimes"],
        ["Majorité requise", "scrutin:kpi-scrutin-requis"],
        ["Non-votants", "scrutin:kpi-scrutin-non-votants"],
        ["Répartition des voix", "scrutin:kpi-scrutin-breakdown", "scrutin:chart-scrutin-positions"],
        ["Votes par groupe", "scrutin:scrutin-groupes-table"],
    ],
};
