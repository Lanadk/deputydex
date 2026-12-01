/** Bilan des votes d'un groupe sur une législature : nombre de votes par position et scrutins participés. */
export type GroupeVotesBilanDTO = {
    groupeCode: string;
    groupeLabel: string;
    /** Scrutins tenus pendant que le groupe existait. */
    nbScrutins: number;
    /** Dont scrutins où au moins un membre a voté pour, contre ou abstention. */
    nbScrutinsParticipes: number;
    pour: number;
    contre: number;
    abstention: number;
    /** Non-votants statutaires : ne pouvaient pas voter, ce ne sont pas des absents. */
    nonVotant: number;
    absent: number;
};
