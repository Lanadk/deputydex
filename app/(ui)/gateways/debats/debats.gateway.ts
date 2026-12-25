import { IDebatsGateway } from "@/app/domains/debats/gateways/IDebatsGateway";
import { DebatDTO } from "@/app/domains/debats/dto/debats.dto";
import { PrisesDeParoleDTO } from "@/app/domains/debats/dto/prises-de-parole.dto";
import { PaginatedResult } from "@/app/_shared/pagination/paginated-result";
import { getJson } from "@/app/(ui)/_shared/http/get-json";

export const debatsGateway: IDebatsGateway = {
    getDebats: (legislature, { page, ...filtres }, signal) =>
        getJson<PaginatedResult<DebatDTO>>(`/api/debats/${legislature}?${new URLSearchParams({ ...filtres, page: String(page) })}`, {
            errorMessage: `Failed to get debates of legislature ${legislature}`,
            signal,
        }),
    getPrisesDeParole: (legislature, type) =>
        getJson<PrisesDeParoleDTO>(`/api/debats/${legislature}/prises-de-parole${type ? `?type=${type}` : ""}`, {
            errorMessage: `Failed to get speeches of legislature ${legislature}`,
        }),
    getDeputeDebats: (uid, legislature) =>
        getJson<DebatDTO[]>(`/api/deputes/${uid}/debats/${legislature}`, {
            errorMessage: `Failed to get debates of depute ${uid}`,
        }),
};
