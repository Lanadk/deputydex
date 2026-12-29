import {IGroupesGateway} from "@/app/domains/groupes/gateways/IGroupesGateway";
import type {
    GroupeCardDTO,
    GroupeInfosDTO,
    GroupeMembersDTO,
    GroupeCompositionDTO,
    GroupeCohesionDTO,
    GroupeComportementDTO,
    GroupeActivityDTO,
    GroupeActivityDetailsDTO,
    GroupesFeminisationDTO,
    GroupesAgeDTO,
    GroupeListDTO,
    GroupesProximiteDTO,
    GroupeVotesBilanDTO,
    GroupeScoreDTO,
    GroupesClassementDTO,
    GroupeBadgeDTO,
} from "@lanadk/deputydex-contracts";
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