import type {
    GroupeCardDTO,
    GroupeInfosDTO,
    GroupeMembersDTO,
    GroupeCompositionDTO,
    GroupeCohesionDTO,
    GroupeComportementDTO,
    GroupeActivityDetailsDTO,
    GroupeActivityDTO,
    GroupesFeminisationDTO,
    GroupesAgeDTO,
    GroupeListDTO,
    GroupesProximiteDTO,
    GroupeVotesBilanDTO,
    GroupeScoreDTO,
    GroupesClassementDTO,
    GroupeBadgeDTO,
} from "@lanadk/deputydex-contracts";

export interface IGroupesGateway {
    getGroupesCards(legislature: number): Promise<GroupeCardDTO[]>;

    /** Liste BRUTE (NI + groupes à 0 membre courant inclus) — voir la route `/api/groupes/list/[legislature]`. PAS un remplaçant de `getGroupesCards`. */
    getGroupesList(legislature: number): Promise<GroupeListDTO>;

    getGroupeInfos(code: string, legislature: number): Promise<GroupeInfosDTO>;

    getGroupeLegislatures(code: string): Promise<number[]>;

    getGroupeMembers(code:string, legislature: number): Promise<GroupeMembersDTO[]>;

    getGroupeComposition(code: string, legislature: number): Promise<GroupeCompositionDTO>;

    getGroupeCohesion(code: string, legislature: number): Promise<GroupeCohesionDTO>;

    getGroupeComportement(code: string, legislature: number): Promise<GroupeComportementDTO>;

    getGroupeActivityCalendar(code: string, legislature: number): Promise<GroupeActivityDTO>;

    getGroupeActivityCalendarDetails(code: string, legislature: number, date: string): Promise<GroupeActivityDetailsDTO[]>

    getGroupesFeminisation(legislature: number): Promise<GroupesFeminisationDTO>;

    getGroupesAge(legislature: number): Promise<GroupesAgeDTO>;

    getGroupesProximite(legislature: number): Promise<GroupesProximiteDTO>;

    /** Bilan des votes d'un groupe : nombres de pour / contre / abstention / non-votant / absent et scrutins participés. */
    getGroupeVotesBilan(code: string, legislature: number): Promise<GroupeVotesBilanDTO>;

    /** Bilan des votes de chaque groupe politique (non-inscrits et groupes sans membre actuel exclus), de la gauche vers la droite. */
    getGroupesVotesBilan(legislature: number): Promise<GroupeVotesBilanDTO[]>;

    /** Score d'activité et ses thèmes ; score vide (null, sans thème) pour les non-inscrits. */
    getGroupeScore(code: string, legislature: number): Promise<GroupeScoreDTO>;

    /** Badges du groupe, sur toutes les législatures couvertes. */
    getGroupeBadges(code: string): Promise<GroupeBadgeDTO[]>;

    /** Classement des groupes sur le score global (`THEME_GLOBAL`) ou un thème. */
    getGroupesClassement(legislature: number, theme: string): Promise<GroupesClassementDTO>;
}