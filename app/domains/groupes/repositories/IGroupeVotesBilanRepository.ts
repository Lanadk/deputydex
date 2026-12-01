import { GroupeVotesBilanEntity } from "@/app/domains/groupes/entities/groupe-votes-bilan.entity";

/** Source : `agg_groupes_stats_votes_bilan` (deputydex-data). */
export interface IGroupeVotesBilanRepository {
    /** Bilan d'UN groupe ; `null` si le groupe n'a pas de ligne sur cette législature. */
    getBilan(code: string, legislature: number): Promise<GroupeVotesBilanEntity | null>;

    /**
     * Bilan de chaque groupe POLITIQUE de la législature : TBD et non-inscrits
     * exclus, groupes sans membre actuel (renommés/dissous) exclus — même
     * périmètre que `IGroupesStatsRepository.getPositionsVoteParGroupe`.
     */
    getBilanParGroupe(legislature: number): Promise<GroupeVotesBilanEntity[]>;
}
