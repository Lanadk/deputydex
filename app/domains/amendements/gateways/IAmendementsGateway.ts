import type { AmendementsDTO } from "@/app/contracts/api.types";

export interface IAmendementsGateway {
    getAmendements(legislature: number): Promise<AmendementsDTO>;
}
