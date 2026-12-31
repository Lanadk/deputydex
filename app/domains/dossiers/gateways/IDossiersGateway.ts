import type { DossierDetailDTO } from "@/app/contracts/api.types";

export interface IDossiersGateway {
    /** `null` si le dossier n'existe pas. */
    findDossier(uid: string): Promise<DossierDetailDTO | null>;
}
