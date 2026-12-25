import type { MesuresLegislatureEntity, SeuilScoreEntity } from "@/app/domains/datasets/entities/mesures-methodologie.entity";

export interface IMesuresMethodologieRepository {
    getMesures(): Promise<MesuresLegislatureEntity[]>;
    getSeuilsScore(): Promise<SeuilScoreEntity[]>;
}
