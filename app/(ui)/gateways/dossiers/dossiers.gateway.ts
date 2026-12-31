import { getJson, getJsonOrNull } from "@/app/(ui)/_shared/http/get-json";
import type { DossierDetailDTO, DossierListPageDTO } from "@/app/contracts/api.types";
import type { IDossiersGateway } from "@/app/domains/dossiers/gateways/IDossiersGateway";

export const dossiersGateway: IDossiersGateway = {
    getDossiersList: (legislature, { page, ...filters }) => {
        const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
        if (page > 1) query.set("page", String(page));
        return getJson<DossierListPageDTO>(`/api/dossiers/list/${legislature}?${query}`, {
            errorMessage: `Failed to get legislative files of legislature ${legislature}`,
        });
    },
    findDossier: (uid) =>
        getJsonOrNull<DossierDetailDTO>(`/api/dossiers/detail/${encodeURIComponent(uid)}`, {
            errorMessage: `Failed to get legislative file ${uid}`,
        }),
};
