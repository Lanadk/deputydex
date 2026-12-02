import {
    AssembleeRemunerationDetailEntity,
    DeputeParticipationSessionEntity,
    DeputeRemunerationDetailEntity,
    DeputeRemunerationLigneEntity,
    GroupeRemunerationEntity,
    RemunerationSimulationDetailEntity,
} from "@/app/domains/remuneration/entities/remuneration.entity";

/** Source : vues `agg_*_remuneration*` (domaine remuneration de deputydex-data). */
export interface IRemunerationRepository {
    /** Synthèse, mois et sessions d'un député ; `null` sans mandat sur la législature. */
    getDepute(uid: string, legislature: number): Promise<DeputeRemunerationDetailEntity | null>;

    /** Tous les députés ayant eu un mandat sur la législature. */
    getDeputes(legislature: number): Promise<DeputeRemunerationLigneEntity[]>;

    /** Groupes politiques (TBD et non-inscrits exclus). */
    getGroupes(legislature: number): Promise<GroupeRemunerationEntity[]>;

    /**
     * Participation de chaque député aux votes solennels de chaque session
     * terminée, sessions d'au moins 10 votes pour lui (même périmètre que
     * `agg_assemblee_remuneration_seuil`).
     */
    getParticipationsSessions(legislature: number): Promise<DeputeParticipationSessionEntity[]>;

    /** Ensemble de l'Assemblée et ses sessions ; `null` sans donnée. */
    getAssemblee(legislature: number): Promise<AssembleeRemunerationDetailEntity | null>;

    /**
     * Simulation de la retenue sur tous les scrutins publics : synthèse et
     * points du périmètre `perimetre_seuil` de la vue (sessions terminées, au
     * moins 10 votes solennels) ; `null` sans donnée.
     */
    getSimulation(legislature: number): Promise<RemunerationSimulationDetailEntity | null>;
}
