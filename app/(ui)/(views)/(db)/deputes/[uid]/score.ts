import { FormulaLibProps } from "@/app/(ui)/component-library/molecules/formula/formula-lib";

/**
 * Textes du score du député (carte d'arène et son détail). Les données
 * viennent de `deputesGateway.getDeputeScore` ; les badges sont à part :
 * voir badges.ts.
 */

/** Lecture rapide du score (repères provisoires, à caler sur la répartition réelle des scores). */
export function verdictScore(score: number | null): string {
    if (score == null) return "Pas assez de données";
    if (score >= 80) return "Très actif";
    if (score >= 60) return "Actif";
    if (score >= 40) return "Dans la moyenne";
    if (score >= 20) return "Peu actif";
    return "Très peu actif";
}

/**
 * Carte du score de qui a présidé l'Assemblée sur la législature : il dirige
 * les séances au lieu d'y prendre part, ses chiffres ne se comparent pas.
 */
export const VERDICT_PRESIDENCE = "Pas de score";
export const LEGENDE_PRESIDENCE =
    "Préside l'Assemblée : dirige les séances, son activité ne se compare pas à celle des autres députés.";

/** Sous le détail du score du député : comment lire les chiffres. */
export const LECTURE_SCORE_DEPUTE =
    "Sur 100 : la part des députés de la législature qu'il fait mieux que. Un thème sans donnée n'est pas compté.";

export const F_DEPUTE_SCORE: FormulaLibProps = {
    label: "score du député",
    result: "S_{d}",
    numerator: "#{ d' : M_{d'} < M_{d} }",
    denominator: "N − 1",
    factor: "× 100",
    legend: [
        { symbol: "d", description: "ce député, sur la législature affichée" },
        { symbol: "M_{d}", description: "moyenne pondérée de ses scores de thème : Σ_{k} w_{k} · s_{d,k} ÷ Σ_{k} w_{k}, sur les thèmes k où il est classé" },
        { symbol: "s_{d,k}", description: "score du thème k : part des députés qu'il fait strictement mieux que sur ce thème, sur 100" },
        { symbol: "w_{k}", description: "poids du thème k (en %, total 100)" },
        { symbol: "N", description: "nombre de députés classés (au-dessus du seuil d'activité)" },
    ],
    note: "Un thème sous son seuil d'activité est ignoré et son poids redistribué ; il faut être classé sur au moins la moitié du poids pour avoir un score.",
};
