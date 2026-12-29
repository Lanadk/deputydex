import type {
    LegislatureDTO,
    PresidenceAssembleeDTO,
    LegislaturesFriseDTO,
    LegislatureOrganisationDTO,
    LegislatureChiffresDTO,
    LegislaturePariteMensuelleDTO,
} from "@lanadk/deputydex-contracts";



export interface ILegislaturesGateway {
    /** Null si la législature n'a pas de données de parité. */
    getPariteMensuelle(legislature: number): Promise<LegislaturePariteMensuelleDTO | null>;
    getCurrent(): Promise<LegislatureDTO | null>;
    getAll(): Promise<LegislatureDTO[]>;
    /** Null si aucune présidence n'est connue pour la législature. */
    getPresidenceAssemblee(legislature: number): Promise<PresidenceAssembleeDTO | null>;
    getFrise(): Promise<LegislaturesFriseDTO>;
    getOrganisation(legislature: number): Promise<LegislatureOrganisationDTO>;
    getChiffres(legislature: number): Promise<LegislatureChiffresDTO>;
}