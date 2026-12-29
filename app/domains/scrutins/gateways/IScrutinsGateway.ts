import { ScrutinsTotalDTO } from "@/app/domains/scrutins/dto/scrutins-total.dto";
import { ScrutinDetailDTO } from "@/app/domains/scrutins/dto/scrutin-detail.dto";
import { ScrutinGroupeVoteDTO } from "@/app/domains/scrutins/dto/scrutin-groupe-vote.dto";
import { ScrutinDeputeVoteDTO } from "@/app/domains/scrutins/dto/scrutin-depute-vote.dto";
import { ScrutinListPageDTO } from "@/app/domains/scrutins/dto/scrutin-list.dto";
import { ScrutinHemicycleDTO } from "@/app/domains/scrutins/dto/scrutin-hemicycle.dto";
import { ScrutinListRawParams } from "@/app/domains/scrutins/filters/scrutin-list.filters";
import { ScrutinPlusSerreDTO } from "@/app/domains/scrutins/dto/scrutin-plus-serre.dto";

export interface IScrutinsGateway {
    /** Liste filtrée et paginée côté serveur */
    getScrutinsList(legislature: number, params: ScrutinListRawParams, signal?: AbortSignal): Promise<ScrutinListPageDTO>;

    /** Le scrutin le plus serré des 30 jours qui finissent au dernier scrutin de la législature */
    getScrutinPlusSerre(legislature: number): Promise<ScrutinPlusSerreDTO>;

    getScrutin(uid: string): Promise<ScrutinDetailDTO>;

    getScrutinGroupes(uid: string): Promise<ScrutinGroupeVoteDTO[]>;

    getScrutinVotes(uid: string): Promise<ScrutinDeputeVoteDTO[]>;

    /** Composition de la salle : blocs de groupes gauche → droite, sièges occupés ou vides */
    getScrutinHemicycle(uid: string): Promise<ScrutinHemicycleDTO>;

    /** Comme `getScrutinDetail`, mais `null` si le scrutin n'existe pas. */
    findScrutinDetail(uid: string): Promise<ScrutinDetailDTO | null>;

    /** Nombre de scrutins de la législature, tous confondus. */
    getScrutinsTotal(legislature: number): Promise<ScrutinsTotalDTO>;
}
