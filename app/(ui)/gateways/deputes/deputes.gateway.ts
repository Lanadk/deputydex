import { IDeputesGateway } from "@/app/domains/deputes/gateways/IDeputesGateway";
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
import { getJson } from "@/app/(ui)/_shared/http/get-json";

export const deputesGateway: IDeputesGateway = {

    getDeputesList: (legislature) =>
        getJson<DeputeListItemDTO[]>(`/api/deputes/list/${legislature}`, { errorMessage: "Failed to get deputes list" }),

    getDeputesCards: (legislature) =>
        getJson<DeputesCardDTO[]>(`/api/deputes/cards/${legislature}`, { errorMessage: "Failed to get deputes cards" }),

    getDeputesIndicateurs: (legislature) =>
        getJson<DeputeIndicateursDTO[]>(`/api/deputes/indicateurs/${legislature}`, { errorMessage: "Failed to get deputes indicateurs" }),

    getDeputesCardsSample: (legislature) =>
        getJson<DeputesCardDTO[]>(`/api/deputes/cards/${legislature}/sample`, { errorMessage: "Failed to get deputes cards sample" }),

    getDeputeActivityCalendar: (uid, legislature) =>
        getJson<DeputeActivityDTO>(`/api/deputes/${uid}/activity/${legislature}`, { errorMessage: "Failed to get depute activity" }),

    getDeputeActivityCalendarDetails: (uid, legislature, date) =>
        getJson<DeputeActivityDetailsDTO[]>(`/api/deputes/${uid}/activity/${legislature}/details?date=${date}`, {
            errorMessage: "Failed to get depute activity details",
        }),

    getDeputeIdentity: (uid, legislature) =>
        getJson<DeputeIdentityDTO>(`/api/deputes/${uid}/identity/${legislature}`, { errorMessage: "Failed to get depute identity" }),

    getDeputeLegislatures: (uid) =>
        getJson<number[]>(`/api/deputes/${uid}/legislatures`, { errorMessage: "Failed to get depute legislatures" }),

    getDeputeMandats: (uid) =>
        getJson<DeputeMandatDTO[]>(`/api/deputes/${uid}/mandats`, { errorMessage: "Failed to get depute mandats" }),

    getDeputeBadges: (uid) =>
        getJson<DeputeBadgeDTO[]>(`/api/deputes/${uid}/badges`, { errorMessage: "Failed to get depute badges" }),

    getDeputeVoteStats: (uid, legislature) =>
        getJson<DeputeVoteStatsDTO>(`/api/deputes/${uid}/vote-stats/${legislature}`, { errorMessage: "Failed to get depute vote stats" }),

    getDeputeScore: (uid, legislature) =>
        getJson<DeputeScoreDTO>(`/api/deputes/${uid}/score/${legislature}`, { errorMessage: "Failed to get depute score" }),

    getDeputesClassement: (legislature, theme) =>
        getJson<DeputesClassementDTO>(`/api/deputes/classement/${legislature}/${theme}`, { errorMessage: "Failed to get deputes classement" }),

    getScoreBareme: (legislature) =>
        getJson<ScoreBaremeDTO>(`/api/deputes/score-bareme/${legislature}`, { errorMessage: "Failed to get score bareme" }),

    getDeputeRecentVotes: (uid, legislature) =>
        getJson<DeputeRecentVoteDTO[]>(`/api/deputes/${uid}/recent-votes/${legislature}`, { errorMessage: "Failed to get depute recent votes" }),

    getDeputeAmendementStats: (uid, legislature) =>
        getJson<DeputeAmendementStatsDTO>(`/api/deputes/${uid}/amendement-stats/${legislature}`, {
            errorMessage: "Failed to get depute amendement stats",
        }),

    getDeputesAgeExtremes: (legislature) =>
        getJson<DeputesAgeExtremesDTO>(`/api/deputes/age-extremes/${legislature}`, { errorMessage: "Failed to get deputes age extremes" }),

    getDeputesTendances: (legislature) =>
        getJson<DeputesTendancesDTO>(`/api/deputes/tendances/${legislature}`, { errorMessage: "Failed to get deputes tendances" }),

    getDeputeDossierContributions: (uid, legislature) =>
        getJson<DeputeDossierContributionDTO[]>(`/api/deputes/${uid}/dossiers/${legislature}`, { errorMessage: "Failed to get depute dossiers" }),

    getDeputeDossierAmendements: (uid, legislature, dossierUid) =>
        getJson<DeputeDossierAmendementDTO[]>(
            `/api/deputes/${uid}/dossiers/${legislature}/${encodeURIComponent(dossierUid)}/amendements`,
            { errorMessage: "Failed to get depute dossier amendements" }
        ),
};
