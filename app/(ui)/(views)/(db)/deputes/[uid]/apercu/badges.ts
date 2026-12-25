import type { ArenaBadgeCaseCardItem } from "@/app/(ui)/section-engine";
import { ARENA_BADGE_STYLES, ArenaBadgeVariant } from "@/app/(ui)/components/arena/arena-badge-lib.variants";
import { formatJourLongFr } from "@/app/_shared/utils/date";
import { DeputeBadgeDTO } from "@/app/domains/deputes/dto/depute-badge.dto";

const isBadgeShape = (shape: string): shape is ArenaBadgeVariant => Object.hasOwn(ARENA_BADGE_STYLES, shape);

/** Étui du député : les badges lus en base, au format de la carte d'arène. */
export function toBadgeCaseItems(badges: DeputeBadgeDTO[]): ArenaBadgeCaseCardItem[] {
    return badges.map((badge) => ({
        id: badge.id,
        // Forme inconnue du front (référentiel en avance) : le badge reste affiché.
        variant: isBadgeShape(badge.shape) ? badge.shape : "etoile",
        label: badge.label,
        description: badge.description,
        ...(badge.earnedOn ? { earnedOn: formatJourLongFr(badge.earnedOn) } : { locked: true }),
    }));
}
