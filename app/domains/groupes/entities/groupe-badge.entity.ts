import { DeputeBadgeEntity } from "@/app/domains/deputes/entities/depute-badge.entity";

/**
 * Un badge de `ref_groupes_badges`, avec ce que le groupe en a fait
 * (`agg_groupes_badges`) : mêmes colonnes qu'un badge de député.
 */
export type GroupeBadgeEntity = DeputeBadgeEntity;
