import type { FormulaLibProps } from "@/app/(ui)/component-library/molecules/formula/formula-lib";
import type { MethodologieTexte } from "@/app/domains/datasets/methodologie-texte";

export type MethodologieThemeId = "presence" | "votes" | "groupes" | "remuneration" | "score" | "travail" | "composition";

export interface MethodologieFiche extends MethodologieTexte {
    formules?: FormulaLibProps[];
}

export interface MethodologieTheme {
    id: MethodologieThemeId;
    title: string;
    /** Le thème en une phrase, pour qui ne lira que cela. */
    enBref: string;
    /** Variable de couleur du thème, pour le repérer dans la bibliothèque. */
    couleur: `--${string}`;
}
