import { GroupeScoreComposanteDTO, GroupeScoreDTO } from "@/app/domains/groupes/dto/groupe-score.dto";
import { FormulaLibProps } from "@/app/(ui)/component-library/molecules/formula/formula-lib";
import { calculerScore } from "@/app/(ui)/(views)/(db)/deputes/[uid]/score";

/**
 * Score du groupe (onglet Score, carte « centre » bleu clair). Comme pour le
 * député (voir deputes/[uid]/score.ts, dont il reprend le calcul et les
 * repères du verdict), les données ne sont pas encore calculées :
 * `scoreGroupeApercu` renvoie une maquette marquée `apercu: true`. À remplacer
 * par l'appel au gateway (même forme : `GroupeScoreDTO`) quand deputydex-data
 * exposera le score. Les badges sont à part : voir badges.ts.
 */

const COMPOSANTES_APERCU: GroupeScoreComposanteDTO[] = [
    { id: "cohesion", label: "Cohésion", description: "Part des votes de ses membres qui suivent la position majoritaire du groupe.", poids: 30, score: 84 },
    { id: "votes", label: "Participation aux votes", description: "Votes exprimés par ses membres parmi les scrutins où ils pouvaient voter.", poids: 25, score: 61 },
    { id: "presence", label: "Présence", description: "Jours de présence de ses membres parmi les jours où ils étaient attendus.", poids: 20, score: 66 },
    { id: "amendements", label: "Amendements", description: "Amendements déposés et adoptés par ses membres, rapportés à son effectif.", poids: 15, score: 52 },
    { id: "textes", label: "Travail sur les textes", description: "Textes déposés et rapports confiés à ses membres.", poids: 10, score: 38 },
];

/** Maquette du score (données fictives), en attendant les vraies données. */
export function scoreGroupeApercu(): GroupeScoreDTO {
    return { score: calculerScore(COMPOSANTES_APERCU), percentile: 55, composantes: COMPOSANTES_APERCU, apercu: true };
}

export const F_GROUPE_SCORE: FormulaLibProps = {
    label: "score du groupe",
    result: "S_{g}",
    numerator: "Σ_{k} w_{k} · s_{g,k}",
    denominator: "Σ_{k} w_{k}",
    legend: [
        { symbol: "g", description: "ce groupe, sur la législature affichée" },
        { symbol: "k", description: "une composante du score (cohésion, votes, présence…), avec un sous-score connu" },
        { symbol: "w_{k}", description: "poids de la composante (en %, total 100)" },
        { symbol: "s_{g,k}", description: "sous-score de g pour la composante k, sur 100" },
    ],
    note: "Une composante sans donnée est ignorée et son poids redistribué. Aperçu : composantes, poids et valeurs sont provisoires.",
};
