/**
 * Un badge de `ref_deputes_badges`, avec la date à laquelle le député l'a
 * obtenu (`agg_deputes_badges`), ou `null`.
 */
export interface DeputeBadgeEntity {
    badge: string;
    label: string;
    description: string;
    shape: string;
    earned_on: Date | null;
}
