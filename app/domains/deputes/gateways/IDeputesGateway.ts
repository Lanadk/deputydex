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

export interface IDeputesGateway {
    /** null : aucune présence mesurée sur la législature. */
    getDeputePresenceBilan(uid: string, legislature: number): Promise<DeputePresenceBilanDTO | null>;
    getDeputesList(legislature: number): Promise<DeputeListItemDTO[]>;
    getDeputesCards(legislature: number): Promise<DeputesCardDTO[]>;
    getDeputesCardsSample(legislature: number): Promise<DeputesCardDTO[]>;
    getDeputesIndicateurs(legislature: number): Promise<DeputeIndicateursDTO[]>;
    getDeputeActivityCalendar(uid: string, legislature: number): Promise<DeputeActivityDTO>;
    getDeputeActivityCalendarDetails(uid: string, legislature: number, date: string): Promise<DeputeActivityDetailsDTO[]>;
    getDeputeIdentity(uid: string, legislature: number): Promise<DeputeIdentityDTO>;
    getDeputeLegislatures(uid: string): Promise<number[]>;
    getDeputeMandats(uid: string): Promise<DeputeMandatDTO[]>;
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
