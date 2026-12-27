import type { PaginatedResult } from "@/app/_shared/pagination/paginated-result";
import type { SearchHitDTO } from "@/app/domains/search/dto/search-hit.dto";

/** Ce que la recherche ne sait pas encore faire, alors que la phrase le demande. */
export type SearchNotice =
  "votes" | "amendments" | "debates" | "texts" | "statistics";

/** Ce qui a été compris de la phrase, pour le dire au visiteur. */
export interface InterpretationDTO {
  groups: { id: string; label: string }[];
  deputy: { uid: string; name: string } | null;
  /** Dates, type de question, réponse, ordre : tels qu'appliqués. */
  labels: string[];
  /** Les mots restants, cherchés dans les textes. */
  text: string;
  notices: SearchNotice[];
}

export interface DeputyCountDTO {
  uid: string;
  name: string;
  group: string | null;
  /** Nombre de résultats dont il est l'auteur. */
  count: number;
}

export interface SearchResultDTO extends PaginatedResult<SearchHitDTO> {
  interpretation: InterpretationDTO | null;
  /** Les auteurs les plus présents, quand la phrase demande « quels députés ». */
  topDeputies: DeputyCountDTO[];
}
