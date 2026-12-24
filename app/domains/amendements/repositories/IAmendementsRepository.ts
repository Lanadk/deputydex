import {
    AmendementsDeputeEntity,
    AmendementsDossierEntity,
    AmendementsGroupeEntity,
    AmendementsTotalEntity,
    CosignatureEntity,
} from "@/app/domains/amendements/entities/amendements.entity";

export interface IAmendementsRepository {
    /** null : aucun amendement sur la législature. */
    getTotal(legislature: number): Promise<AmendementsTotalEntity | null>;
    getGroupes(legislature: number): Promise<AmendementsGroupeEntity[]>;
    getDeputes(legislature: number): Promise<AmendementsDeputeEntity[]>;
    getDossiers(legislature: number): Promise<AmendementsDossierEntity[]>;
    getCosignatures(legislature: number): Promise<CosignatureEntity[]>;
}
