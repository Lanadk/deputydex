import {LegislatureDTO} from "@/app/domains/legislatures/dto/legislature.dto";
import {ILegislaturesGateway} from "@/app/domains/legislatures/gateways/ILegislaturesGateway";
import {PresidenceAssembleeDTO} from "@/app/domains/legislatures/dto/presidence-assemblee.dto";
import {LegislaturesFriseDTO} from "@/app/domains/legislatures/dto/legislatures-frise.dto";
import {LegislatureOrganisationDTO} from "@/app/domains/legislatures/dto/legislature-organisation.dto";
import {LegislatureChiffresDTO} from "@/app/domains/legislatures/dto/legislature-chiffres.dto";
import {LegislaturePariteMensuelleDTO} from "@/app/domains/legislatures/dto/legislature-parite-mensuelle.dto";
import {getJson, getJsonOrNull} from "@/app/(ui)/_shared/http/get-json";

export const legislaturesGateway: ILegislaturesGateway = {
    getCurrent: () =>
        getJsonOrNull<LegislatureDTO>("/api/legislatures/current", { errorMessage: "Failed to get current legislature" }),

    getAll: () =>
        getJson<LegislatureDTO[]>("/api/legislatures", { errorMessage: "Failed to get legislatures" }),

    getPresidenceAssemblee: (legislature) =>
        getJsonOrNull<PresidenceAssembleeDTO>(`/api/legislatures/${legislature}/presidence-assemblee`, {
            errorMessage: "Failed to get presidence of the Assemblee",
        }),

    getFrise: () =>
        getJson<LegislaturesFriseDTO>("/api/legislatures/frise", { errorMessage: "Failed to get legislatures timeline" }),

    getOrganisation: (legislature) =>
        getJson<LegislatureOrganisationDTO>(`/api/legislatures/${legislature}/organisation`, {
            errorMessage: `Failed to get organisation of legislature ${legislature}`,
        }),

    getPariteMensuelle: (legislature) =>
        getJsonOrNull<LegislaturePariteMensuelleDTO>(`/api/legislatures/${legislature}/parite`, {
            errorMessage: `Failed to get parity of legislature ${legislature}`,
        }),

    getChiffres: (legislature) =>
        getJson<LegislatureChiffresDTO>(`/api/legislatures/${legislature}/chiffres`, {
            errorMessage: `Failed to get figures of legislature ${legislature}`,
        }),
};
