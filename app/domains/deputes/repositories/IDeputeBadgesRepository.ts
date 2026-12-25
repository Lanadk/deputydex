import { DeputeBadgeEntity } from "@/app/domains/deputes/entities/depute-badge.entity";

/** Source : `ref_deputes_badges` et `agg_deputes_badges` (deputydex-data). */
export interface IDeputeBadgesRepository {
    /** Tous les badges du référentiel, dans leur ordre, obtenus ou non par le député. */
    getBadges(uid: string): Promise<DeputeBadgeEntity[]>;
}
