import type { CalculSqlFile } from "@/app/domains/datasets/calcul-sql";
import type { FormulaLibProps } from "@/app/(ui)/component-library/molecules/formula/formula-lib";

export type GraphiqueId =
    | "presence-comparaison"
    | "presence-par-mois"
    | "jours-de-presence-par-mois"
    | "jours-de-presence-par-source"
    | "presence-par-annee-de-mandat"
    | "participation-par-mois"
    | "votes-par-mois";

/** Ce que la figure animée met en évidence à une étape du calcul. */
export type VueFigure =
    | { type: "jours"; vue: "calendrier" | "seances" | "attendus" | "presents" | "sources" | "taux" }
    | { type: "scrutins"; vue: "tous" | "hors-censure" | "possibles" | "delegations" | "taux" };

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
    /** Titre du graphique tel qu'il est affiché sur le site. */
    titre: string;
    /** La question à laquelle le graphique répond, en une phrase. */
    montre: string;
    /** Ce que chaque barre, courbe ou couleur compte. */
    elements: { nom: string; definition: string }[];
    etapes: EtapeCalcul[];
    choix: Choix[];
    limites: string[];
    formules: FormulaLibProps[];
    /** Thème de la page Méthodologie qui propose le parcours complet. */
    parcours: "presence" | "score" | "remuneration";
}
