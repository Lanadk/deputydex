/**
 * Routes déjà servies par deputydex-api. Une route qui n'est pas ici reste celle du site
 * (`/api/acteurs/export`). Un domaine s'ajoute quand ses réponses ont été comparées.
 */
const ROUTES_API = ["/api/acteurs", "/api/acteurs/:id((?!export$)[^/]+)"];

/** Sans adresse, aucune réécriture : le site répond avec ses propres routes. */
export function apiRewrites(apiUrl: string | undefined): { source: string; destination: string }[] {
    if (!apiUrl) return [];
    const base = apiUrl.replace(/\/+$/, "");
    return ROUTES_API.map((source) => ({ source, destination: `${base}${source.replace(/\(.*\)/, "")}` }));
}
