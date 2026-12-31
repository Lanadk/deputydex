import { SEARCH_VISIBLE } from "./app/(ui)/components/search/visibility";
import { apiBaseUrl } from "./app/_shared/http/api-base-url";

/** Domaines servis au navigateur par deputydex-api. Le reste de `/api` (cache, outils de développement) est au site. */
const DOMAINES_API = [
    "acteurs",
    "amendements",
    "datasets",
    "debats",
    "deputes",
    "dossiers",
    "groupes",
    "legislatures",
    "questions",
    "scrutins",
    "search",
    "statistics",
];

export function apiRewrites(): { source: string; destination: string }[] {
    return DOMAINES_API.filter((domaine) => domaine !== "search" || SEARCH_VISIBLE)
        .map((domaine) => `/api/${domaine}/:path*`)
        .map((source) => ({
            source,
            destination: `${apiBaseUrl()}${source}`,
        }));
}
