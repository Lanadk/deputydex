import { BadgeObtentionDTO, BadgeUnit } from "@/app/domains/deputes/dto/depute-badge.dto";

/**
 * Un badge de `ref_deputes_badges`, avec ce que le député en a fait
 * (`agg_deputes_badges`) : date d'obtention et avancement, `null` à défaut.
 */
export interface DeputeBadgeEntity {
    badge: string;
    label: string;
    description: string;
    shape: string;
    earned_on: Date | null;
    times_earned: number | null;
    history: BadgeObtentionDTO[] | null;
    threshold: number;
    unit: BadgeUnit;
    current_value: number | null;
    legislature: number | null;
}
