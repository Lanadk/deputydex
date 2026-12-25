import { GroupeBadgeEntity } from "@/app/domains/groupes/entities/groupe-badge.entity";

/** Source : `ref_groupes_badges` et `agg_groupes_badges` (deputydex-data). */
export interface IGroupeBadgesRepository {
    /** Tous les badges du référentiel, dans leur ordre, obtenus ou non par le groupe. */
    getBadges(code: string): Promise<GroupeBadgeEntity[]>;
}
