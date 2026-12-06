/** Valeur des options « tous » : SelectLib réserve "" à son placeholder, et le serveur ignore toute valeur inconnue. */
export const ALL = "tous";

export type Filters = { portee: string; resultat: string; type: string; objet: string };

/** Filtres à l'ouverture de `/scrutins` (aussi ceux du préchauffage du cache). */
export const DEFAULT_FILTERS: Filters = { portee: "importants", resultat: ALL, type: ALL, objet: ALL };
