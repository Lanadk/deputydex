import type { FormulaLibProps } from "@/app/(ui)/component-library/molecules/formula/formula-lib";

export type MethodologieThemeId = "presence" | "votes" | "groupes" | "remuneration" | "score" | "travail" | "composition";

/**
 * Une fiche répond à une question à plusieurs niveaux, du plus accessible (`resume`)
 * au plus fin (`formules`, `technique`). Un niveau absent n'est pas affiché.
 */
export interface MethodologieFiche {
    /** Identifiant stable : sert d'ancre (`/methodologie#<theme>/<fiche>`). */
    id: string;
    title: string;
    resume: string;
    regles?: string[];
    /** Pourquoi ce choix de calcul plutôt qu'un autre. */
    justification?: string;
    /** Ce que le chiffre ne dit pas, ou dit mal. */
    limites?: string[];
    formules?: FormulaLibProps[];
    /** Fichiers SQL de `deputydex-data` qui appliquent la règle (chemin sous `src/sql/scripts`). */
    technique?: string[];
    sources?: { label: string; href?: string }[];
}

export interface MethodologieTheme {
    id: MethodologieThemeId;
    title: string;
    /** Le thème en une phrase, pour qui ne lira que cela. */
    enBref: string;
    /** Variable de couleur du thème, pour le repérer dans la bibliothèque. */
    couleur: `--${string}`;
}
