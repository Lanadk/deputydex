import { FormulaLibProps } from "@/app/(ui)/component-library/molecules/formula/formula-lib";

/**
 * Textes du score du groupe (carte d'arène et son détail), lu de deux
 * façons : le score médian de ses députés, et le rang du groupe parmi ceux de
 * la législature. Les données viennent de `groupesGateway.getGroupeScore` ;
 * les repères du verdict sont ceux du député (deputes/[uid]/score.ts), les
 * badges sont à part : voir badges.ts.
 */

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
    note: "Le rang du groupe est un classement à part, entre les groupes d'au moins 15 députés de la législature (non-inscrits exclus).",
};
