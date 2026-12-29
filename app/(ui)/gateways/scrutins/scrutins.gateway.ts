import { IScrutinsGateway } from "@/app/domains/scrutins/gateways/IScrutinsGateway";
import type {
    ScrutinsTotalDTO,
    ScrutinDetailDTO,
    ScrutinGroupeVoteDTO,
    ScrutinDeputeVoteDTO,
    ScrutinListPageDTO,
    ScrutinHemicycleDTO,
    ScrutinPlusSerreDTO,
} from "@lanadk/deputydex-contracts";
import { getJson, getJsonOrNull } from "@/app/(ui)/_shared/http/get-json";

export const scrutinsGateway: IScrutinsGateway = {
    getScrutinsList(legislature, params, signal) {
        const query = new URLSearchParams();
        for (const [key, value] of Object.entries(params)) {
            if (value) query.set(key, value);
        }
        return getJson<ScrutinListPageDTO>(`/api/scrutins/list/${legislature}?${query}`, { errorMessage: "Failed to get scrutins", signal });
    },

    getScrutinPlusSerre: (legislature) =>
        getJson<ScrutinPlusSerreDTO>(`/api/scrutins/plus-serre/${legislature}`, { errorMessage: "Failed to get closest scrutin" }),

    getScrutin: (uid) =>
        getJson<ScrutinDetailDTO>(`/api/scrutins/${encodeURIComponent(uid)}`, { errorMessage: "Failed to get scrutin" }),

    getScrutinGroupes: (uid) =>
        getJson<ScrutinGroupeVoteDTO[]>(`/api/scrutins/${encodeURIComponent(uid)}/groupes`, { errorMessage: "Failed to get scrutin groupes" }),

    getScrutinVotes: (uid) =>
        getJson<ScrutinDeputeVoteDTO[]>(`/api/scrutins/${encodeURIComponent(uid)}/votes`, { errorMessage: "Failed to get scrutin votes" }),

    getScrutinHemicycle: (uid) =>
        getJson<ScrutinHemicycleDTO>(`/api/scrutins/${encodeURIComponent(uid)}/hemicycle`, { errorMessage: "Failed to get scrutin hemicycle" }),

    findScrutinDetail: (uid) =>
        getJsonOrNull<ScrutinDetailDTO>(`/api/scrutins/${encodeURIComponent(uid)}`, { errorMessage: "Failed to get scrutin" }),

    getScrutinsTotal: (legislature) =>
        getJson<ScrutinsTotalDTO>(`/api/scrutins/total/${legislature}`, { errorMessage: "Failed to get scrutins total" }),
};
