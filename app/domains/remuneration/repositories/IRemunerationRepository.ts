import {
    AssembleeRemunerationDetailEntity,
    DeputeRemunerationDetailEntity,
    DeputeRemunerationLigneEntity,
    GroupeRemunerationEntity,
} from "@/app/domains/remuneration/entities/remuneration.entity";

/** Source : vues `agg_*_remuneration*` (domaine remuneration de deputydex-data). */
export interface IRemunerationRepository {
    /** Synthèse, mois et sessions d'un député ; `null` sans mandat sur la législature. */
    getDepute(uid: string, legislature: number): Promise<DeputeRemunerationDetailEntity | null>;

    /** Tous les députés ayant eu un mandat sur la législature. */
    getDeputes(legislature: number): Promise<DeputeRemunerationLigneEntity[]>;

    /** Groupes politiques (TBD et non-inscrits exclus). */
    getGroupes(legislature: number): Promise<GroupeRemunerationEntity[]>;

    /** Ensemble de l'Assemblée et ses sessions ; `null` sans donnée. */
    getAssemblee(legislature: number): Promise<AssembleeRemunerationDetailEntity | null>;
}
