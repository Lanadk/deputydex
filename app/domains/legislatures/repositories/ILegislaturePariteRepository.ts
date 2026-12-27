import { LegislaturePariteMensuelleRow } from "@/app/domains/legislatures/entities/legislature-parite-mensuelle.entity";

export interface ILegislaturePariteRepository {
    /** Points de la législature, sans ordre garanti ; liste vide si elle est inconnue. */
    getPariteMensuelle(legislature: number): Promise<LegislaturePariteMensuelleRow[]>;
}
