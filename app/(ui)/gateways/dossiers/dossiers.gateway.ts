import { getJsonOrNull } from "@/app/(ui)/_shared/http/get-json";
import type { DossierDetailDTO } from "@/app/contracts/api.types";
import type { IDossiersGateway } from "@/app/domains/dossiers/gateways/IDossiersGateway";

export const dossiersGateway: IDossiersGateway = {
    findDossier: (uid) =>
        getJsonOrNull<DossierDetailDTO>(`/api/dossiers/detail/${encodeURIComponent(uid)}`, {
            errorMessage: `Failed to get legislative file ${uid}`,
        }),
};
