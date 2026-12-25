import { DeputeActivityEntity } from "@/app/domains/deputes/entities/depute-activity.entity";
import { DeputeActivityDTO } from "@/app/domains/deputes/dto/depute-activity.dto";

// [etape:niveaux]
function toLevel(count: number): number {
    if (count === 0) return 0;
    if (count <= 3) return 1;
    if (count <= 8) return 2;
    if (count <= 20) return 3;
    return 4;
}
// [/etape:niveaux]

export function mapEntityToDeputeActivityDTO(
    entities: DeputeActivityEntity[]
): DeputeActivityDTO {
    if (!entities || entities.length === 0) return [];

    return entities.map((e) => {
        const count = Number(e.total_count ?? 0);

        return {
            date: e.activity_date.toISOString().slice(0, 10),
            count,
            level: toLevel(count),
        };
    });
}
