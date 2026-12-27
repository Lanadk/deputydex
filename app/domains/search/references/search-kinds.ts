/* Les filtres que chaque contenu sait appliquer, en plus des dates et de la législature. */
import type { SearchCriteria, SearchKind } from "@/app/domains/search/filters/search.filters";
import { SEARCH_KINDS } from "@/app/domains/search/filters/search.filters";

type Capability = "type" | "answered" | "ministries" | "groups" | "authors" | "outcome" | "dossier";

const CAPABILITIES: Record<SearchKind, Capability[]> = {
    questions: ["type", "answered", "ministries", "groups", "authors"],
    amendments: ["groups", "authors", "outcome", "dossier"],
    speeches: ["groups", "authors"],
    ballots: ["outcome", "dossier"],
    dossiers: ["authors"],
};

type Asked = Pick<
    SearchCriteria,
    "type" | "answered" | "ministries" | "groupCodes" | "actorUids" | "outcome" | "dossier" | "facets"
>;

/** Les contenus qui peuvent répondre : un filtre qu'un contenu ignore l'écarte. */
export function kindsFor(chosen: SearchKind | null, asked: Asked): SearchKind[] {
    const { facets } = asked;
    const needed: (Capability | false)[] = [
        asked.type !== null && "type",
        asked.answered !== null && "answered",
        (asked.ministries.length > 0 || facets.includes("ministries")) && "ministries",
        (asked.groupCodes.length > 0 || facets.includes("groups")) && "groups",
        (asked.actorUids !== null || facets.includes("authors")) && "authors",
        asked.outcome !== null && "outcome",
        asked.dossier !== null && "dossier",
    ];
    return (chosen ? [chosen] : [...SEARCH_KINDS]).filter((kind) =>
        needed.every((capability) => !capability || CAPABILITIES[kind].includes(capability)),
    );
}
