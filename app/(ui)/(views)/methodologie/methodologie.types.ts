import type { FormulaLibProps } from "@/app/(ui)/component-library/molecules/formula/formula-lib";

export type MethodologieThemeId = "presence" | "score" | "remuneration";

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

/** Une tournure à éviter et sa version juste. */
export interface PhrasePresse {
    aEviter: string;
    juste: string;
}

export interface MethodologieTheme {
    id: MethodologieThemeId;
    title: string;
    /** Le thème en une phrase, pour qui ne lira que cela. */
    enBref: string;
    phrases: PhrasePresse[];
    fiches: MethodologieFiche[];
}

/** Une question de l'entrée de page, qui mène à la fiche qui y répond. */
export interface MethodologieQuestion {
    question: string;
    themeId: MethodologieThemeId;
    ficheId: string;
}
