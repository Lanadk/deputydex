import { PalierRetenue, ZoneSeuil } from "@/app/domains/remuneration/remuneration-rules";

/** Un député sur une session terminée, placé par rapport au seuil des 2/3. */
export type DeputeParticipationSessionDTO = {
    uid: string;
    nom: string;
    groupeCode: string | null;
    session: string;
    votes: number;
    participations: number;
    /** Participations ÷ votes, en %. */
    taux: number;
    /** Votes d'écart au nombre qui évite la retenue (négatif : retenue). */
    ecart: number;
    zone: ZoneSeuil;
};

/** Montants d'un mois complet de mandat (au dernier jour de mandat), bruts, en euros. */
export type RemunerationMensuelleDTO = {
    indemniteBase: number;
    indemniteResidence: number;
    indemniteFonction: number;
    /** Base + résidence + fonction. */
    indemniteParlementaire: number;
    indemnitesSpeciales: number;
    retenue: number;
    brut: number;
};

export type DeputeRemunerationSessionDTO = {
    session: string;
    enCours: boolean;
    scrutinsSolennels: number;
    nonVotesStatutaires: number;
    participations: number;
    tauxParticipation: number | null;
    palier: PalierRetenue;
    retenue: number;
};

/** Rémunération brute ESTIMÉE d'un député sur une législature. */
export type DeputeRemunerationDTO = {
    legislature: number;
    enMandat: boolean;
    premierJour: string;
    dernierJour: string;
    moisMandat: number;
    /** Un mois complet au dernier jour de mandat. */
    mensuel: RemunerationMensuelleDTO;
    /** `mensuel.brut` × 12. */
    brutAnnuel: number;
    brutMensuelMoyen: number;
    brutAnnuelMoyen: number;
    cumul: { indemniteParlementaire: number; indemnitesSpeciales: number; retenues: number; brut: number };
    fonctionsActuelles: string[];
    fonctionsExercees: string[];
    sessionsAvecRetenue: number;
    mois: { mois: string; joursMandat: number; joursMois: number; indemnitesSpeciales: number; retenue: number; brut: number }[];
    sessions: DeputeRemunerationSessionDTO[];
};

/** Un député dans un classement ou sur l'hémicycle. */
export type DeputeRemunerationLigneDTO = {
    uid: string;
    nom: string;
    groupeCode: string | null;
    brutMensuelMoyen: number;
    brutMensuel: number;
    retenuesTotal: number;
    indemnitesSpecialesMensuelles: number;
    /**
     * Écart mensuel moyen à l'indemnité parlementaire : indemnités spéciales −
     * retenues, par mois de mandat. > 0 : fonction rémunérée ; 0 : indemnité
     * complète ; < 0 : retenues. Indépendant des revalorisations du barème.
     */
    ecartMensuelMoyen: number;
    fonctions: string[];
    enMandat: boolean;
};

export type GroupeRemunerationDTO = {
    groupeCode: string;
    groupeLabel: string;
    nbDeputes: number;
    brutMensuelMoyen: number;
    indemnitesSpecialesMensuellesMoyennes: number;
    retenueMensuelleMoyenne: number;
    nbDeputesAvecRetenue: number;
    brutTotal: number;
    retenuesTotal: number;
};

export type AssembleeRemunerationSessionDTO = {
    session: string;
    enCours: boolean;
    scrutinsSolennels: number;
    nbDeputes: number;
    nbDeputesRetenueTiers: number;
    nbDeputesRetenueDeuxTiers: number;
    tauxParticipationMoyen: number | null;
    retenuesTotal: number;
};

export type AssembleeRemunerationDTO = {
    legislature: number;
    nbDeputes: number;
    brutTotal: number;
    indemnitesSpecialesTotal: number;
    retenuesTotal: number;
    brutMensuelMoyen: number;
    retenueMensuelleMoyenne: number;
    brutMensuelMin: number;
    brutMensuelMedian: number;
    brutMensuelMax: number;
    nbDeputesAvecRetenue: number;
    nbDeputesAvecFonction: number;
    sessions: AssembleeRemunerationSessionDTO[];
    /**
     * Répartition des députés × sessions terminées (au moins 10 votes solennels)
     * selon l'écart, en votes, au nombre qui évite la retenue : 0 = pile au
     * seuil, < 0 = retenue ; -6 et +6 regroupent « ou moins » / « ou plus ».
     */
    repartitionSeuil: { ecart: number; nbCas: number; part: number }[];
};
