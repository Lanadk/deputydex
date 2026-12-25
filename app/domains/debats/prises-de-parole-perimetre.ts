/** `scope_id` des vues de prises de parole pour toute la législature. */
export const PERIMETRE_LEGISLATURE = "legislature";

/** `scope_id` de la séance d'un débat : son identifiant sans le numéro du point de l'ordre du jour. */
export const perimetreSeance = (debatId: string) => debatId.replace(/-[^-]*$/, "");
