import { IDeputesGateway } from "@/app/domains/deputes/gateways/IDeputesGateway";
import { DeputeIdentityDTO } from "@/app/domains/deputes/dto/depute-identity.dto";
import { DeputeMandatDTO } from "@/app/domains/deputes/dto/depute-mandat.dto";
import { DeputeVoteStatsDTO } from "@/app/domains/deputes/dto/depute-vote-stats.dto";
import { DeputeScoreDTO } from "@/app/domains/deputes/dto/depute-score.dto";
import { DeputesClassementDTO } from "@/app/domains/deputes/dto/score-classement.dto";
import { ScoreBaremeDTO } from "@/app/domains/deputes/dto/score-bareme.dto";
import { DeputeRecentVoteDTO } from "@/app/domains/deputes/dto/depute-recent-vote.dto";
import { DeputeAmendementStatsDTO } from "@/app/domains/deputes/dto/depute-amendement-stats.dto";
import { DeputeListItemDTO } from "@/app/domains/deputes/dto/depute-list-item.dto";
import { DeputesCardDTO } from "@/app/domains/deputes/dto/deputes-card.dto";
import { DeputeActivityDTO } from "@/app/domains/deputes/dto/depute-activity.dto";
import { DeputeActivityDetailsDTO } from "@/app/domains/deputes/dto/depute-activity-details.dto";
import { DeputesAgeExtremesDTO } from "@/app/domains/deputes/dto/deputes-age-extremes.dto";
import { DeputesTendancesDTO } from "@/app/domains/deputes/dto/deputes-tendances.dto";
import { DeputeDossierContributionDTO } from "@/app/domains/deputes/dto/depute-dossier-contribution.dto";
import { DeputeDossierAmendementDTO } from "@/app/domains/deputes/dto/depute-dossier-amendement.dto";
import { DeputeIndicateursDTO } from "@/app/domains/presence/dto/depute-indicateurs.dto";
import { DeputePresenceBilanDTO } from "@/app/domains/presence/dto/depute-presence-bilan.dto";
import { getJson, getJsonOrNull } from "@/app/(ui)/_shared/http/get-json";

export const deputesGateway: IDeputesGateway = {
    getDeputePresenceBilan: (uid, legislature) =>
        getJsonOrNull<DeputePresenceBilanDTO>(`/api/deputes/${uid}/presence/${legislature}`, { errorMessage: "Failed to get depute presence" }),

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
