import {GroupeCardDTO} from "@/app/domains/groupes/dto/groupe-card.dto";
import {GroupeInfosDTO} from "@/app/domains/groupes/dto/groupe-infos.dto";
import {GroupeMembersDTO} from "@/app/domains/groupes/dto/groupe-members.dto";
import {GroupeCompositionDTO} from "@/app/domains/groupes/dto/groupe-composition.dto";
import {GroupeCohesionDTO} from "@/app/domains/groupes/dto/groupe-cohesion.dto";
import {GroupeComportementDTO} from "@/app/domains/groupes/dto/groupe-comportement.dto";
import {GroupeActivityDetailsDTO} from "@/app/domains/groupes/dto/groupe-activity-details.dto";
import {GroupeActivityDTO} from "@/app/domains/groupes/dto/groupe-activity.dto";
import {GroupesFeminisationDTO} from "@/app/domains/groupes/dto/groupes-feminisation.dto";
import {GroupesAgeDTO} from "@/app/domains/groupes/dto/groupes-age.dto";
import {GroupeListDTO} from "@/app/domains/groupes/dto/groupe-stats-catalog.dto";
import {GroupesProximiteDTO} from "@/app/domains/groupes/dto/groupes-proximite.dto";
import {GroupeVotesBilanDTO} from "@/app/domains/groupes/dto/groupe-votes-bilan.dto";
import {GroupeScoreDTO} from "@/app/domains/groupes/dto/groupe-score.dto";
import {GroupesClassementDTO} from "@/app/domains/groupes/dto/groupe-classement.dto";
import {GroupeBadgeDTO} from "@/app/domains/groupes/dto/groupe-badge.dto";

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