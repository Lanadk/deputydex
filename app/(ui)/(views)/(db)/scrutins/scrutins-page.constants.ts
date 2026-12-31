/** Valeur des options « tous » : SelectLib réserve "" à son placeholder, et le serveur ignore toute valeur inconnue. */
export const ALL = "tous";

export type Filters = { portee: string; resultat: string; type: string; objet: string; du: string; au: string };

/** Filtres à l'ouverture de `/scrutins` (aussi ceux du préchauffage du cache). */
export const DEFAULT_FILTERS: Filters = { portee: "importants", resultat: ALL, type: ALL, objet: ALL, du: "", au: "" };

/** Nombre de filtres qui s'écartent de leur valeur à l'ouverture de la page. */
export function countActiveFilters(filters: Filters): number {
    return (Object.keys(DEFAULT_FILTERS) as (keyof Filters)[])
        .filter((key) => filters[key] !== DEFAULT_FILTERS[key])
        .length;
}
