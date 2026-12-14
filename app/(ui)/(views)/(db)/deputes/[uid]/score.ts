import { DeputeScoreComposanteDTO, DeputeScoreDTO } from "@/app/domains/deputes/dto/depute-score.dto";
import { sortComposantesParPoids } from "@/app/domains/deputes/score-composantes";
import { FormulaLibProps } from "@/app/(ui)/component-library/molecules/formula/formula-lib";

/**
 * Score du député (carte d'arène et son détail). Les données ne sont pas
 * encore calculées : `scoreDeputeApercu` renvoie une maquette marquée
 * `apercu: true`. À remplacer par l'appel au gateway (même forme :
 * `DeputeScoreDTO`) quand deputydex-data exposera le score. Les badges sont à
 * part : voir badges.ts.
 */

const EFFECTIF_APERCU = 577;

const COMPOSANTES_APERCU: DeputeScoreComposanteDTO[] = [
    { id: "votes_solennels", label: "Votes solennels", description: "Votes exprimés parmi les votes solennels où il pouvait voter.", poids: 20, score: 81, rang: 110, effectif: EFFECTIF_APERCU, valeur: 94, unite: "pourcentage" },
    { id: "scrutins_ordinaires", label: "Scrutins ordinaires", description: "Votes exprimés parmi les scrutins publics ordinaires où il pouvait voter.", poids: 15, score: 58, rang: 243, effectif: EFFECTIF_APERCU, valeur: 21, unite: "pourcentage" },
    { id: "commission", label: "Travail en commission", description: "Réunions de commission où il est noté présent, parmi celles où il est convoqué.", poids: 15, score: 73, rang: 157, effectif: EFFECTIF_APERCU, valeur: 78, unite: "pourcentage" },
    { id: "interventions", label: "Interventions en séance", description: "Prises de parole dans l'hémicycle, par mois de mandat.", poids: 10, score: 46, rang: 312, effectif: EFFECTIF_APERCU, valeur: 6.2, unite: "par_mois" },
    { id: "questions", label: "Questions au Gouvernement", description: "Questions écrites et orales posées, par mois de mandat.", poids: 10, score: 62, rang: 220, effectif: EFFECTIF_APERCU, valeur: 4.1, unite: "par_mois" },
    { id: "amendements_deposes", label: "Amendements déposés", description: "Amendements dont il est l'auteur, par mois de mandat.", poids: 10, score: 69, rang: 180, effectif: EFFECTIF_APERCU, valeur: 18.5, unite: "par_mois" },
    { id: "amendements_adoptes", label: "Amendements adoptés", description: "Amendements dont il est l'auteur et qui ont été adoptés, par mois de mandat.", poids: 10, score: 55, rang: 261, effectif: EFFECTIF_APERCU, valeur: 0.8, unite: "par_mois" },
    { id: "rapports", label: "Rapports", description: "Textes dont il a été nommé rapporteur, par an de mandat.", poids: 10, score: null, rang: null, effectif: null, valeur: null, unite: "par_an" },
];

/** Maquette du score (données fictives), en attendant les vraies données. */
export function scoreDeputeApercu(): DeputeScoreDTO {
    return { score: 68, rang: 186, effectif: EFFECTIF_APERCU, composantes: sortComposantesParPoids(COMPOSANTES_APERCU), apercu: true };
}

/** Lecture rapide du score (repères provisoires, à caler sur la répartition réelle des scores). */
export function verdictScore(score: number | null): string {
    if (score == null) return "Pas assez de données";
    if (score >= 80) return "Très actif";
    if (score >= 60) return "Actif";
    if (score >= 40) return "Dans la moyenne";
    if (score >= 20) return "Peu actif";
    return "Très peu actif";
}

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
    note: "Un thème sans donnée est ignoré et son poids redistribué. Aperçu : thèmes, poids et valeurs sont provisoires.",
};
