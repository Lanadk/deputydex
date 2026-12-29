/** Domaines servis par deputydex-api. Un domaine s'ajoute quand ses réponses ont été comparées à celles du site. */
const DOMAINES_API = [
    "amendements",
    "datasets",
    "debats",
    "deputes",
    "groupes",
    "legislatures",
    "questions",
    "scrutins",
    "search",
    "statistics",
];

/** `/api/acteurs/export` reste dans le site. */
const ROUTES_ACTEURS = ["/api/acteurs", "/api/acteurs/:id((?!export$)[^/]+)"];

/** Sans adresse, aucune réécriture : le site répond avec ses propres routes. */
export function apiRewrites(apiUrl: string | undefined): { source: string; destination: string }[] {
    if (!apiUrl) return [];
    const base = apiUrl.replace(/\/+$/, "");
    const sources = [...ROUTES_ACTEURS, ...DOMAINES_API.map((domaine) => `/api/${domaine}/:path*`)];
    return sources.map((source) => ({ source, destination: `${base}${source.replace(/\(.*\)/, "")}` }));
}
