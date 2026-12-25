import { toISODateOnly } from "@/app/_shared/utils/date";
import { DeputeBadgeEntity } from "@/app/domains/deputes/entities/depute-badge.entity";
import { DeputeBadgeDTO } from "@/app/domains/deputes/dto/depute-badge.dto";

export function mapEntityToDeputeBadgeDTO(entity: DeputeBadgeEntity): DeputeBadgeDTO {
    return {
        id: entity.badge,
        label: entity.label,
        description: entity.description,
        shape: entity.shape,
        earnedOn: toISODateOnly(entity.earned_on),
        timesEarned: entity.times_earned ?? 0,
        history: entity.history ?? [],
        progress: {
            current: entity.current_value,
            target: entity.threshold,
            unit: entity.unit,
            legislature: entity.legislature,
        },
    };
}
