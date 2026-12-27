import type { PaginatedResult } from "@/app/_shared/pagination/paginated-result";
import type { SearchHitDTO } from "@/app/domains/search/dto/search-hit.dto";

/** Ce qui a été compris de la phrase, pour le dire au visiteur. */
export interface InterpretationDTO {
    groups: { id: string; label: string }[];
    deputy: { uid: string; name: string } | null;
    /** Auteurs, dates, type de question, réponse, ordre : tels qu'appliqués. */
    labels: string[];
    /** Les mots restants, cherchés dans les textes. */
    text: string;
    /** Ce que la phrase demande et que la recherche ne couvre pas (« les votes »). */
    notices: string[];
    /** Les pages du site qui répondent. */
    destinations: { label: string; href: string }[];
}

export interface DeputyCountDTO {
    uid: string;
    name: string;
    group: string | null;
    /** Nombre de résultats dont il est l'auteur. */
    count: number;
}

export interface BreakdownDTO {
    title: string;
    rows: { label: string; count: number }[];
}

export interface SearchResultDTO extends PaginatedResult<SearchHitDTO> {
    interpretation: InterpretationDTO | null;
    /** Les auteurs les plus présents, quand la phrase demande « quels députés ». */
    topDeputies: DeputyCountDTO[];
    /** Répartition des résultats : par année, par groupe, par ministère. */
    breakdowns: BreakdownDTO[];
}
