/**
 * Une fiche répond à une question à plusieurs niveaux, du plus accessible (`resume`)
 * au plus fin (`technique`). Un niveau absent n'est pas affiché.
 */
export interface MethodologieTexte {
    /** Identifiant stable : sert d'ancre (`/methodologie#<theme>/<fiche>`). */
    id: string;
    title: string;
    resume: string;
    regles?: string[];
    /** Pourquoi ce choix de calcul plutôt qu'un autre. */
    justification?: string;
    /** Ce que le chiffre ne dit pas, ou dit mal. */
    limites?: string[];
    /** Fichiers SQL de `deputydex-data` qui appliquent la règle (chemin sous `src/sql/scripts`). */
    technique?: string[];
    sources?: { label: string; href?: string }[];
}
