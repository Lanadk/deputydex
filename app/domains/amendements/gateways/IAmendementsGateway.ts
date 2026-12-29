import type { AmendementsDTO } from "@lanadk/deputydex-contracts";

export interface IAmendementsGateway {
    getAmendements(legislature: number): Promise<AmendementsDTO>;
}
