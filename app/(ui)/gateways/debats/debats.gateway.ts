import { IDebatsGateway } from "@/app/domains/debats/gateways/IDebatsGateway";
import { DebatDTO, ParoleDTO } from "@/app/domains/debats/dto/debats.dto";
import { PaginatedResult } from "@/app/_shared/pagination/paginated-result";
import { getJson } from "@/app/(ui)/_shared/http/get-json";

export const debatsGateway: IDebatsGateway = {
    getDebats: (legislature, { page, ...filtres }, signal) =>
        getJson<PaginatedResult<DebatDTO>>(`/api/debats/${legislature}?${new URLSearchParams({ ...filtres, page: String(page) })}`, {
            errorMessage: `Failed to get debates of legislature ${legislature}`,
            signal,
        }),
    getDeputeDebats: (uid, legislature) =>
        getJson<DebatDTO[]>(`/api/deputes/${uid}/debats/${legislature}`, {
            errorMessage: `Failed to get debates of depute ${uid}`,
        }),
    getDeputeParoles: (uid, legislature, debatId) =>
        getJson<ParoleDTO[]>(`/api/deputes/${uid}/debats/${legislature}/${encodeURIComponent(debatId)}`, {
            errorMessage: `Failed to get speeches of depute ${uid}`,
        }),
};
