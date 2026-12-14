import { GroupeScoreComposanteDTO, GroupeScoreDTO } from "@/app/domains/groupes/dto/groupe-score.dto";
import { sortComposantesParPoids } from "@/app/domains/deputes/score-composantes";
import { FormulaLibProps } from "@/app/(ui)/component-library/molecules/formula/formula-lib";

/**
 * Score du groupe (carte d'arène et son détail), lu de deux façons : le score
 * médian de ses députés, et le rang du groupe parmi ceux de la législature.
 * Comme pour le député (voir deputes/[uid]/score.ts, dont il reprend les
 * repères du verdict), les données ne sont pas encore calculées :
 * `scoreGroupeApercu` renvoie une maquette marquée `apercu: true`. À remplacer
 * par l'appel au gateway (même forme : `GroupeScoreDTO`) quand deputydex-data
 * exposera le score. Les badges sont à part : voir badges.ts.
 */

const EFFECTIF_APERCU = 11;

const COMPOSANTES_APERCU: GroupeScoreComposanteDTO[] = [
    { id: "votes_solennels", label: "Votes solennels", description: "Votes exprimés par ses députés parmi les votes solennels où ils pouvaient voter.", poids: 20, score: 64, rang: 3, effectif: EFFECTIF_APERCU, valeur: 91, unite: "pourcentage" },
    { id: "scrutins_ordinaires", label: "Scrutins ordinaires", description: "Votes exprimés par ses députés parmi les scrutins publics ordinaires où ils pouvaient voter.", poids: 15, score: 52, rang: 5, effectif: EFFECTIF_APERCU, valeur: 18, unite: "pourcentage" },
    { id: "commission", label: "Travail en commission", description: "Réunions de commission où ses députés sont notés présents, parmi celles où ils sont convoqués.", poids: 15, score: 57, rang: 4, effectif: EFFECTIF_APERCU, valeur: 71, unite: "pourcentage" },
    { id: "interventions", label: "Interventions en séance", description: "Prises de parole de ses députés, par député et par mois de mandat.", poids: 10, score: 49, rang: 6, effectif: EFFECTIF_APERCU, valeur: 5.4, unite: "par_mois" },
    { id: "questions", label: "Questions au Gouvernement", description: "Questions écrites et orales de ses députés, par député et par mois de mandat.", poids: 10, score: 58, rang: 4, effectif: EFFECTIF_APERCU, valeur: 3.7, unite: "par_mois" },
    { id: "amendements_deposes", label: "Amendements déposés", description: "Amendements de ses députés, par député et par mois de mandat.", poids: 10, score: 61, rang: 3, effectif: EFFECTIF_APERCU, valeur: 15.2, unite: "par_mois" },
    { id: "amendements_adoptes", label: "Amendements adoptés", description: "Amendements adoptés de ses députés, par député et par mois de mandat.", poids: 10, score: 43, rang: 7, effectif: EFFECTIF_APERCU, valeur: 0.5, unite: "par_mois" },
    { id: "rapports", label: "Rapports", description: "Textes confiés à ses députés comme rapporteurs, par député et par an de mandat.", poids: 10, score: 38, rang: 8, effectif: EFFECTIF_APERCU, valeur: 0.6, unite: "par_an" },
];

/** Maquette du score (données fictives), en attendant les vraies données. */
export function scoreGroupeApercu(): GroupeScoreDTO {
    return { score: 55, rang: 4, effectif: EFFECTIF_APERCU, composantes: sortComposantesParPoids(COMPOSANTES_APERCU), apercu: true };
}

/** Légende de la carte : les deux lectures du score (député médian, rang parmi les groupes). */
export function legendeScoreGroupe(score: number | null, rang: string | null): string | undefined {
    const parts = [
        score != null ? `Député médian : mieux que ${score} % des députés` : null,
        rang != null ? `${rang} groupes` : null,
    ].filter((p): p is string => p != null);
    return parts.length > 0 ? parts.join(" · ") : undefined;
}

/** Sous le détail du score du groupe : comment lire les chiffres. */
export const LECTURE_SCORE_GROUPE =
    "Sur 100 : le score médian de ses députés. Rang : parmi les groupes de la législature.";

export const F_GROUPE_SCORE: FormulaLibProps = {
    label: "score du groupe",
    result: "S_{g}",
    numerator: "médiane_{d ∈ g} S_{d}",
    legend: [
        { symbol: "g", description: "ce groupe, sur la législature affichée" },
        { symbol: "S_{d}", description: "score d'un de ses députés d, sur 100 (voir le score du député)" },
    ],
    note: "Le rang du groupe est un classement à part, entre les groupes de la législature. Aperçu : thèmes, poids et valeurs sont provisoires.",
};
