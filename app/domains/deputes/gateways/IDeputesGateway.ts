import type {
    DeputeIdentityDTO,
    DeputeBadgeDTO,
    DeputeMandatDTO,
    DeputeVoteStatsDTO,
    DeputeScoreDTO,
    DeputesClassementDTO,
    ScoreBaremeDTO,
    DeputeRecentVoteDTO,
    DeputeAmendementStatsDTO,
    DeputeListItemDTO,
    DeputesCardDTO,
    DeputeActivityDTO,
    DeputeActivityDetailsDTO,
    DeputesAgeExtremesDTO,
    DeputesTendancesDTO,
    DeputeDossierContributionDTO,
    DeputeDossierAmendementDTO,
    DeputeIndicateursDTO,
} from "@lanadk/deputydex-contracts";

export interface IDeputesGateway {
    getDeputesList(legislature: number): Promise<DeputeListItemDTO[]>;
    getDeputesCards(legislature: number): Promise<DeputesCardDTO[]>;
    getDeputesCardsSample(legislature: number): Promise<DeputesCardDTO[]>;
    getDeputesIndicateurs(legislature: number): Promise<DeputeIndicateursDTO[]>;
    getDeputeActivityCalendar(uid: string, legislature: number): Promise<DeputeActivityDTO>;
    getDeputeActivityCalendarDetails(uid: string, legislature: number, date: string): Promise<DeputeActivityDetailsDTO[]>;
    getDeputeIdentity(uid: string, legislature: number): Promise<DeputeIdentityDTO>;
    getDeputeLegislatures(uid: string): Promise<number[]>;
    getDeputeMandats(uid: string): Promise<DeputeMandatDTO[]>;
    getDeputeBadges(uid: string): Promise<DeputeBadgeDTO[]>;
    getDeputeVoteStats(uid: string, legislature: number): Promise<DeputeVoteStatsDTO>;
    /** Score d'activité et ses thèmes ; score vide (null, sans thème) sans donnée sur la législature. */
    getDeputeScore(uid: string, legislature: number): Promise<DeputeScoreDTO>;
    /** Classement des députés sur le score global (`THEME_GLOBAL`) ou un thème. */
    getDeputesClassement(legislature: number, theme: string): Promise<DeputesClassementDTO>;
    /** Percentiles par thème de tous les députés, pour recalculer le score avec un barème choisi. */
    getScoreBareme(legislature: number): Promise<ScoreBaremeDTO>;
    getDeputeRecentVotes(uid: string, legislature: number): Promise<DeputeRecentVoteDTO[]>;
    getDeputeAmendementStats(uid: string, legislature: number): Promise<DeputeAmendementStatsDTO>;
    getDeputesAgeExtremes(legislature: number): Promise<DeputesAgeExtremesDTO>;
    getDeputesTendances(legislature: number): Promise<DeputesTendancesDTO>;
    getDeputeDossierContributions(uid: string, legislature: number): Promise<DeputeDossierContributionDTO[]>;
    getDeputeDossierAmendements(uid: string, legislature: number, dossierUid: string): Promise<DeputeDossierAmendementDTO[]>;
}
