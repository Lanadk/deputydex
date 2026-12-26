import type { LanaTone } from "@/app/(ui)/component-library/_core/utils/tones";
import type { MethodologieFiche, MethodologieThemeId } from "@/app/(ui)/components/methodologie/methodologie.types";
import type { CalculSqlFile } from "@/app/domains/datasets/calcul-sql";
import type { FormulaLibProps } from "@/app/(ui)/component-library/molecules/formula/formula-lib";

export type GraphiqueId =
    | "presence-comparaison"
    | "presence-par-mois"
    | "jours-de-presence-par-mois"
    | "jours-de-presence-par-source"
    | "presence-par-annee-de-mandat"
    | "participation-par-mois"
    | "votes-par-mois"
    | "fidelite-au-groupe"
    | "repartition-des-votes"
    | "calendrier-activite"
    | "proximite-entre-groupes"
    | "cohesion-par-mois"
    | "participation-autour-du-seuil"
    | "hemicycle-d-un-scrutin"
    | "score-d-activite"
    | "remuneration-par-mois"
    | "questions-par-type"
    | "themes-des-questions"
    | "questions-par-groupe"
    | "delais-de-reponse"
    | "questions-par-ministere"
    | "prises-de-parole-par-camp"
    | "mots-par-camp"
    | "parole-des-orateurs";

/** Forme de ce qui est affiché : sert à ranger les explications. */
export type FormeGraphique = "Barres" | "Courbes" | "Anneau" | "Radar" | "Nuage de points" | "Calendrier" | "Hémicycle" | "Chiffre clé" | "Tableau";

/** Couleur d'un élément d'une figure d'exemple. */
export type Ton = LanaTone;

/** Ce que la figure animée met en évidence à une étape du calcul. */
export type VueFigure =
    | { type: "jours"; vue: "calendrier" | "seances" | "attendus" | "presents" | "sources" | "taux" }
    | { type: "scrutins"; vue: "tous" | "hors-censure" | "possibles" | "delegations" | "taux" }
    /** Des cases identiques, par paquets de même couleur : « combien sur combien ». */
    | { type: "cases"; groupes: { nombre: number; ton: Ton; nom: string }[]; legende: string }
    /** Des barres horizontales, avec au besoin un seuil : des quantités à comparer. */
    | { type: "barres"; barres: { nom: string; valeur: number; affiche?: string; ton: Ton }[]; seuil?: { valeur: number; nom: string }; legende: string };

export interface EtapeCalcul {
    titre: string;
    texte: string;
    /** Le passage du SQL qui fait cette étape, délimité dans le fichier par `-- [etape:passage]` … `-- [/etape:passage]`. */
    code: { fichier: CalculSqlFile; passage: string };
    figure: VueFigure;
}

export interface Choix {
    question: string;
    reponse: string;
    /** Chiffre qui résume la raison du choix, avec ce qu'il mesure. */
    cle?: { valeur: string; legende: string };
}

/** Tout ce qu'il faut pour comprendre un graphique : sa page sous `/methodologie/graphiques`. */
export interface ExplicationGraphique {
    id: GraphiqueId;
    forme: FormeGraphique;
    /** Titre du graphique tel qu'il est affiché sur le site. */
    titre: string;
    /** La question à laquelle le graphique répond, en une phrase. */
    montre: string;
    /** Ce que chaque barre, courbe ou couleur compte. */
    elements: { nom: string; definition: string }[];
    /** Les règles qui s'appliquent, rappelées sur sa page (`regles/`). */
    regles: MethodologieFiche[];
    etapes: EtapeCalcul[];
    choix: Choix[];
    limites: string[];
    formules: FormulaLibProps[];
    /** Rayon de la bibliothèque où il est rangé. */
    theme: MethodologieThemeId;
}
