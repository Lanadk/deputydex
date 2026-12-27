/* Les filtres que chaque contenu sait appliquer, en plus des dates et de la législature. */
import type { SearchCriteria, SearchKind } from "@/app/domains/search/filters/search.filters";
import { SEARCH_KINDS } from "@/app/domains/search/filters/search.filters";

type Capability = "type" | "answered" | "ministries" | "groups" | "authors" | "outcome" | "dossier" | "companion" | "vote";

const CAPABILITIES: Record<SearchKind, Capability[]> = {
    questions: ["type", "answered", "ministries", "groups", "authors"],
    amendments: ["groups", "authors", "outcome", "dossier", "companion"],
    speeches: ["groups", "authors", "companion"],
    ballots: ["outcome", "dossier", "companion", "vote"],
    dossiers: ["authors", "companion"],
};

type Asked = Pick<
    SearchCriteria,
    "type" | "answered" | "ministries" | "groupCodes" | "actorUids" | "outcome" | "dossier" | "companion" | "vote" | "facets"
>;

/** L'ordre des sections de la page de résultats. */
export const SECTION_ORDER: SearchKind[] = ["dossiers", "ballots", "questions", "amendments", "speeches"];

/** Un scrutin n'a pas d'auteur : il ne répond que pour le vote d'un seul député. */
const votedOn = ({ actorUids, facets }: Asked) => actorUids?.length === 1 && !facets.includes("authors");

/** Les contenus qui peuvent répondre : un filtre qu'un contenu ignore l'écarte. */
export function kindsFor(chosen: SearchKind | null, asked: Asked, asksVotes = false): SearchKind[] {
    const { facets } = asked;
    const needed: (Capability | false)[] = [
        asked.type !== null && "type",
        asked.answered !== null && "answered",
        (asked.ministries.length > 0 || facets.includes("ministries")) && "ministries",
        (asked.groupCodes.length > 0 || facets.includes("groups")) && "groups",
        (asked.actorUids !== null || facets.includes("authors")) && "authors",
        asked.outcome !== null && "outcome",
        asked.dossier !== null && "dossier",
        asked.companion !== null && "companion",
        asked.vote !== null && "vote",
    ];
    return (chosen ? [chosen] : [...SEARCH_KINDS]).filter((kind) =>
        needed.every(
            (capability) =>
                !capability ||
                CAPABILITIES[kind].includes(capability) ||
                // « qui a voté contre… » : les députés demandés se lisent sur la page du scrutin.
                (kind === "ballots" && capability === "authors" && (votedOn(asked) || (asksVotes && asked.actorUids === null))),
        ),
    );
}
