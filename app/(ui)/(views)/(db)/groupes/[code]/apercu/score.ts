import { FormulaLibProps } from "@/app/(ui)/component-library/molecules/formula/formula-lib";

/**
 * Textes du score du groupe (carte d'arène et son détail), lu de deux
 * façons : le score médian de ses députés, et le rang du groupe parmi ceux de
 * la législature. Les données viennent de `groupesGateway.getGroupeScore` ;
 * la mention d'un score absent est celle du député (deputes/[uid]/score.ts), les
 * badges sont à part : voir badges.ts.
 */

/**
 * Légende de la carte : la lecture du score par le député médian (le rang est
 * dans le lien vers le classement) ; `baremeChoisi` le rappelle quand il suit
 * le barème de l'utilisateur.
 */
export function legendeScoreGroupe(score: number | null, baremeChoisi = false): string | undefined {
    if (score == null) return undefined;
    return `Député médian : devance ${score} % des députés${baremeChoisi ? ", selon votre barème" : ""}`;
}

/** Rang du groupe pour le lien vers le classement (ex. « 4e sur 11 groupes ») ; null sans rang. */
export function libelleRangGroupe(rang: string | null): string | null {
    return rang != null ? `${rang} groupes` : null;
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
    note: "Le rang du groupe est un classement à part, entre les groupes d'au moins 15 députés de la législature (non-inscrits exclus).",
};
