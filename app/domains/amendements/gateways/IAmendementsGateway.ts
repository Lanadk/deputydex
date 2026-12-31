import type { AmendementDetailDTO, AmendementListPageDTO, AmendementOptionsDTO, AmendementsDTO } from "@/app/contracts/api.types";

/** Filtres de la liste, envoyés tels quels à l'API : une valeur vide est sans effet. */
export type AmendementListParams = Record<"q" | "issue" | "instance" | "groupe" | "depute" | "dossier" | "du" | "au", string> & { page: number };

export interface IAmendementsGateway {
    getAmendements(legislature: number): Promise<AmendementsDTO>;
    /** Liste filtrée et paginée côté serveur, du dépôt le plus récent au plus ancien. */
    getAmendementsList(legislature: number, params: AmendementListParams): Promise<AmendementListPageDTO>;
    /** Les choix de chaque filtre, réduits par les autres. La recherche et la page sont sans effet. */
    getAmendementOptions(legislature: number, filters: Omit<AmendementListParams, "q" | "page">): Promise<AmendementOptionsDTO>;
    /** `null` si l'amendement n'existe pas. */
    findAmendement(uid: string): Promise<AmendementDetailDTO | null>;
}
