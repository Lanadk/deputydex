import { LegislaturePariteMensuelleRow } from "@/app/domains/legislatures/entities/legislature-parite-mensuelle.entity";
import { LegislaturePariteMensuelleDTO } from "@/app/domains/legislatures/dto/legislature-parite-mensuelle.dto";

export function mapLegislaturePariteMensuelleToPointDTO(row: LegislaturePariteMensuelleRow): LegislaturePariteMensuelleDTO["points"][number] {
    return { date: row.date_point.toISOString().slice(0, 10), percent: row.pct_femmes };
}
