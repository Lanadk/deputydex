export const SEARCH_PAGE_SIZE = 10;
export const SEARCH_QUERY_MAX_LENGTH = 200;
/** Au-delà, personne ne lit : la page demandée est ramenée à cette limite. */
export const SEARCH_MAX_PAGE = 1000;

/**
 * Marques posées par le repository autour des passages trouvés, lues par le mapper.
 * Des caractères de contrôle, absents des textes : aucun HTML ne traverse l'API.
 */
export const HIGHLIGHT_START = "\u0002";
export const HIGHLIGHT_END = "\u0003";
