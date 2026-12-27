import type { PaginatedResult } from "@/app/_shared/pagination/paginated-result";
import type { SearchHitDTO } from "@/app/domains/search/dto/search-hit.dto";
import type { SearchKind } from "@/app/domains/search/filters/search.filters";

/** Des graphiques du site à montrer dans les résultats. */
export interface PersonDTO {
    uid: string;
    name: string;
    group: string | null;
    departments: string;
}

export interface ChartRequestDTO {
    scope: "deputy" | "group" | "assembly";
    /** Uid du député, code du groupe ou thème des chiffres clés. */
    id: string;
    name: string;
    /** Sections à afficher ; vide pour un thème : ses premières. */
    sections: string[];
    /** Un seul bloc de la section ; absent : la section entière. */
    block?: string;
}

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
    charts: ChartRequestDTO[];
    /** La réponse en une phrase, quand la question porte sur un fait. */
    answer: string | null;
    /** Les députés demandés par « liste des députés… » ; vide sinon. */
    people: PersonDTO[];
    /** Législature des graphiques ; `null` : celle choisie sur le site. */
    legislature: number | null;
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

/** Des députés classés sur un taux, en réponse à « qui est le plus… ». */
export interface RankingDTO {
    title: string;
    /** « d'absence », « de participation »… */
    unit: string;
    rows: { uid: string; name: string; group: string | null; rate: number }[];
}

export interface SearchResultDTO extends PaginatedResult<SearchHitDTO> {
    interpretation: InterpretationDTO | null;
    /** Les auteurs les plus présents, quand la phrase demande « quels députés ». */
    topDeputies: DeputyCountDTO[];
    /** Répartition des résultats : par année, par groupe, par ministère. */
    breakdowns: BreakdownDTO[];
    ranking: RankingDTO | null;
    /** Les seuls députés qui donnent un résultat sur l'onglet ; `null` : pas de choix à offrir. */
    deputyChoices: { uid: string; name: string; count: number }[] | null;
    /** Par contenu : ses premiers résultats sur « Tout », son seul compte quand un contenu est choisi. */
    sections: { kind: SearchKind; total: number; items: SearchHitDTO[] }[];
    /** Le dossier auquel la recherche est limitée. */
    dossier: { uid: string; title: string } | null;
}
