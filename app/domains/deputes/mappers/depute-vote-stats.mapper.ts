import { DeputeVoteStatsEntity } from "@/app/domains/deputes/entities/depute-vote-stats.entity";
import { DeputeVoteStatsDTO } from "@/app/domains/deputes/dto/depute-vote-stats.dto";

/**
 * Compte lu dans la vue, `null` s'il est absent : une colonne manque quand la vue en base n'a pas
 * été recréée après un changement de sa définition (deputydex-data), et `Number(undefined)` donnerait NaN.
 */
function compte(value: number | bigint | null | undefined): number | null {
    if (value == null) return null;
    const n = Number(value);
    return Number.isNaN(n) ? null : n;
}

export function mapDeputeVoteStatsEntityToDTO(entity: DeputeVoteStatsEntity): DeputeVoteStatsDTO {
    const scrutinsMandat = compte(entity.scrutins_mandat);
    const nonVotantsStatutaires = compte(entity.non_votants_statutaires);
    return {
        totalVotes: Number(entity.total_votes),
        totalPour: Number(entity.total_pour),
        totalContre: Number(entity.total_contre),
        totalAbstentions: Number(entity.total_abstentions),
        totalNonVotants: Number(entity.total_non_votants),
        rebelVotesCount: Number(entity.total_rebel),
        tauxFidelite: entity.taux_fidelite !== null ? Math.round(Number(entity.taux_fidelite)) : null,
        // Une décimale : la participation est souvent faible (des centaines de scrutins par jour).
        tauxParticipation: entity.taux_participation !== null ? Math.round(Number(entity.taux_participation) * 10) / 10 : null,
        scrutinsVotables: scrutinsMandat !== null && nonVotantsStatutaires !== null ? scrutinsMandat - nonVotantsStatutaires : null,
        votesExprimes: compte(entity.votes_exprimes),
        votesParDelegation: compte(entity.votes_par_delegation),
    };
}
