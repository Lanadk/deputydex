import { DeputePresenceLegislatureRow } from "@/app/domains/presence/entities/presence-stats.entity";
import { DeputePresenceBilanDTO } from "@/app/domains/presence/dto/depute-presence-bilan.dto";

export function mapDeputePresenceBilanToDTO(row: DeputePresenceLegislatureRow): DeputePresenceBilanDTO {
    return { joursAttendus: row.jours_attendus, joursPresents: row.jours_presents, taux: row.taux_presence };
}
