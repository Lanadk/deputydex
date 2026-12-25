import {IGroupesGateway} from "@/app/domains/groupes/gateways/IGroupesGateway";
import {GroupeCardDTO} from "@/app/domains/groupes/dto/groupe-card.dto";
import {GroupeInfosDTO} from "@/app/domains/groupes/dto/groupe-infos.dto";
import {GroupeMembersDTO} from "@/app/domains/groupes/dto/groupe-members.dto";
import {GroupeCompositionDTO} from "@/app/domains/groupes/dto/groupe-composition.dto";
import {GroupeCohesionDTO} from "@/app/domains/groupes/dto/groupe-cohesion.dto";
import {GroupeComportementDTO} from "@/app/domains/groupes/dto/groupe-comportement.dto";
import {GroupeActivityDTO} from "@/app/domains/groupes/dto/groupe-activity.dto";
import {GroupeActivityDetailsDTO} from "@/app/domains/groupes/dto/groupe-activity-details.dto";
import {GroupesFeminisationDTO} from "@/app/domains/groupes/dto/groupes-feminisation.dto";
import {GroupesAgeDTO} from "@/app/domains/groupes/dto/groupes-age.dto";
import {GroupeListDTO} from "@/app/domains/groupes/dto/groupe-stats-catalog.dto";
import {GroupesProximiteDTO} from "@/app/domains/groupes/dto/groupes-proximite.dto";
import {GroupeVotesBilanDTO} from "@/app/domains/groupes/dto/groupe-votes-bilan.dto";
import {GroupeScoreDTO} from "@/app/domains/groupes/dto/groupe-score.dto";
import {GroupesClassementDTO} from "@/app/domains/groupes/dto/groupe-classement.dto";
import {GroupeBadgeDTO} from "@/app/domains/groupes/dto/groupe-badge.dto";
import {getJson} from "@/app/(ui)/_shared/http/get-json";

export const groupesGateway: IGroupesGateway = {
    getGroupesCards: (legislature: number) =>
        getJson<GroupeCardDTO[]>(`/api/groupes/cards/${legislature}`, { errorMessage: "Failed to get groupes cards" }),

    getGroupesList: (legislature: number) =>
        getJson<GroupeListDTO>(`/api/groupes/list/${legislature}`, { errorMessage: "Failed to get groupes list" }),

    getGroupeInfos: (code: string, legislature: number) =>
        getJson<GroupeInfosDTO>(`/api/groupes/infos/${code}/${legislature}`, { errorMessage: "Failed to get groupe infos" }),

    getGroupeLegislatures: (code: string) =>
        getJson<number[]>(`/api/groupes/legislatures/${code}`, { errorMessage: "Failed to get groupe legislatures" }),

    getGroupeMembers: (code: string, legislature: number) =>
        getJson<GroupeMembersDTO[]>(`/api/groupes/members/${code}/${legislature}`, { errorMessage: "Failed to get groupe members" }),

    getGroupeComposition: (code: string, legislature: number) =>
        getJson<GroupeCompositionDTO>(`/api/groupes/composition/${code}/${legislature}`, { errorMessage: "Failed to get groupe composition" }),

    getGroupeCohesion: (code: string, legislature: number) =>
        getJson<GroupeCohesionDTO>(`/api/groupes/cohesion/${code}/${legislature}`, { errorMessage: "Failed to get groupe cohesion" }),

    getGroupeComportement: (code: string, legislature: number) =>
        getJson<GroupeComportementDTO>(`/api/groupes/comportement/${code}/${legislature}`, { errorMessage: "Failed to get groupe comportement" }),

    getGroupeActivityCalendar: (code: string, legislature: number) =>
        getJson<GroupeActivityDTO>(`/api/groupes/activity/${code}/${legislature}`, { errorMessage: "Failed to get activity" }),

    getGroupeActivityCalendarDetails: (code: string, legislature: number, date: string) =>
        getJson<GroupeActivityDetailsDTO[]>(`/api/groupes/activity/${code}/${legislature}/details?date=${date}`, { errorMessage: "Failed to get activity" }),

    getGroupesFeminisation: (legislature: number) =>
        getJson<GroupesFeminisationDTO>(`/api/groupes/feminisation/${legislature}`, { errorMessage: "Failed to get groupes feminisation" }),

    getGroupesAge: (legislature: number) =>
        getJson<GroupesAgeDTO>(`/api/groupes/age/${legislature}`, { errorMessage: "Failed to get groupes age" }),

    getGroupesProximite: (legislature: number) =>
        getJson<GroupesProximiteDTO>(`/api/groupes/proximite/${legislature}`, { errorMessage: "Failed to get groupes proximite" }),

    getGroupeVotesBilan: (code: string, legislature: number) =>
        getJson<GroupeVotesBilanDTO>(`/api/groupes/votes-bilan/${code}/${legislature}`, { errorMessage: "Failed to get groupe votes bilan" }),

    getGroupesVotesBilan: (legislature: number) =>
        getJson<GroupeVotesBilanDTO[]>(`/api/groupes/votes-bilan-groupes/${legislature}`, { errorMessage: "Failed to get groupes votes bilan" }),

    getGroupeScore: (code: string, legislature: number) =>
        getJson<GroupeScoreDTO>(`/api/groupes/score/${code}/${legislature}`, { errorMessage: "Failed to get groupe score" }),

    getGroupeBadges: (code: string) =>
        getJson<GroupeBadgeDTO[]>(`/api/groupes/badges/${code}`, { errorMessage: "Failed to get groupe badges" }),

    getGroupesClassement: (legislature: number, theme: string) =>
        getJson<GroupesClassementDTO>(`/api/groupes/classement/${legislature}/${theme}`, { errorMessage: "Failed to get groupes classement" }),
};