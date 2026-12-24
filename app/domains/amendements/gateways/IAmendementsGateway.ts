import { AmendementsDTO } from "@/app/domains/amendements/dto/amendements.dto";

export interface IAmendementsGateway {
    getAmendements(legislature: number): Promise<AmendementsDTO>;
}
