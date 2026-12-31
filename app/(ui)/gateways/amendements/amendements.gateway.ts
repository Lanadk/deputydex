import { IAmendementsGateway } from "@/app/domains/amendements/gateways/IAmendementsGateway";
import type { AmendementDetailDTO, AmendementListPageDTO, AmendementOptionsDTO, AmendementsDTO } from "@/app/contracts/api.types";
import { getJson, getJsonOrNull } from "@/app/(ui)/_shared/http/get-json";

// Les sections d'une page se chargent ensemble : une seule requête pour toutes.
const enCours = new Map<number, Promise<AmendementsDTO>>();

export const amendementsGateway: IAmendementsGateway = {
    getAmendements: (legislature) => {
        const attente = enCours.get(legislature);
        if (attente) return attente;
        const requete = getJson<AmendementsDTO>(`/api/amendements/${legislature}`, {
            errorMessage: `Failed to get amendments of legislature ${legislature}`,
        }).finally(() => enCours.delete(legislature));
        enCours.set(legislature, requete);
        return requete;
    },

    getAmendementsList: (legislature, { page, ...filters }) => {
        const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
        if (page > 1) query.set("page", String(page));
        return getJson<AmendementListPageDTO>(`/api/amendements/list/${legislature}?${query}`, {
            errorMessage: `Failed to get amendments list of legislature ${legislature}`,
        });
    },

    getAmendementOptions: (legislature, filters) => {
        const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
        return getJson<AmendementOptionsDTO>(`/api/amendements/options/${legislature}?${query}`, {
            errorMessage: `Failed to get filter options of legislature ${legislature}`,
        });
    },

    findAmendement: (uid) =>
        getJsonOrNull<AmendementDetailDTO>(`/api/amendements/detail/${encodeURIComponent(uid)}`, {
            errorMessage: `Failed to get amendment ${uid}`,
        }),
};
