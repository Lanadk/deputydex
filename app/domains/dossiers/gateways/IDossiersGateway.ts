import type { DossierDetailDTO, DossierListPageDTO } from "@/app/contracts/api.types";

/** Filtres de la liste, envoyés tels quels à l'API : une valeur vide est sans effet. */
export type DossierListParams = Record<"q" | "statut" | "type" | "du" | "au", string> & { page: number };

export interface IDossiersGateway {
    /** Liste filtrée et paginée côté serveur, du plus récemment actif au plus ancien. */
    getDossiersList(legislature: number, params: DossierListParams): Promise<DossierListPageDTO>;
    /** `null` si le dossier n'existe pas. */
    findDossier(uid: string): Promise<DossierDetailDTO | null>;
}
