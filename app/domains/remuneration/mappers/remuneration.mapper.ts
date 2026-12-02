import {
    AssembleeRemunerationDetailEntity,
    DeputeParticipationSessionEntity,
    DeputeRemunerationDetailEntity,
    DeputeRemunerationLigneEntity,
    DeputeSimulationSessionEntity,
    GroupeRemunerationEntity,
    RemunerationSimulationDetailEntity,
} from "@/app/domains/remuneration/entities/remuneration.entity";
import {
    AssembleeRemunerationDTO,
    DeputeParticipationSessionDTO,
    DeputeRemunerationDTO,
    DeputeRemunerationLigneDTO,
    DeputeSimulationSessionDTO,
    GroupeRemunerationDTO,
    RemunerationSimulationDTO,
} from "@/app/domains/remuneration/dto/remuneration.dto";
import { palierRetenue, seuilsParticipation, zoneSeuil } from "@/app/domains/remuneration/remuneration-rules";

const jour = (d: Date) => d.toISOString().slice(0, 10);
const arrondi = (n: number) => Math.round(n * 100) / 100;
/** `n ÷ total` en %, au dixième ; 0 sans total. */
const pourcentage = (n: number, total: number) => (total > 0 ? Math.round((n / total) * 1000) / 10 : 0);

export function mapEntityToDeputeRemunerationDTO({ synthese: s, mois, sessions }: DeputeRemunerationDetailEntity): DeputeRemunerationDTO {
    return {
        legislature: s.legislature,
        enMandat: s.en_mandat,
        premierJour: jour(s.premier_jour),
        dernierJour: jour(s.dernier_jour),
        moisMandat: s.mois_mandat,
        mensuel: {
            indemniteBase: s.indemnite_base_mensuelle,
            indemniteResidence: s.indemnite_residence_mensuelle,
            indemniteFonction: s.indemnite_fonction_mensuelle,
            indemniteParlementaire: arrondi(s.indemnite_base_mensuelle + s.indemnite_residence_mensuelle + s.indemnite_fonction_mensuelle),
            indemnitesSpeciales: s.indemnites_speciales_mensuelles,
            retenue: s.retenue_mensuelle,
            brut: s.brut_mensuel,
        },
        brutAnnuel: arrondi(s.brut_mensuel * 12),
        brutMensuelMoyen: s.brut_mensuel_moyen,
        brutAnnuelMoyen: s.brut_annuel_moyen,
        cumul: {
            indemniteParlementaire: s.indemnite_parlementaire_total,
            indemnitesSpeciales: s.indemnites_speciales_total,
            retenues: s.retenues_total,
            brut: s.brut_total,
        },
        fonctionsActuelles: s.fonctions_actuelles,
        fonctionsExercees: s.fonctions_exercees,
        sessionsAvecRetenue: s.sessions_avec_retenue,
        mois: mois.map((m) => ({
            mois: jour(m.mois).slice(0, 7),
            joursMandat: m.jours_mandat,
            joursMois: m.jours_mois,
            indemnitesSpeciales: m.indemnites_speciales,
            retenue: m.retenue_scrutins,
            brut: m.brut,
        })),
        sessions: sessions.map((x) => ({
            session: x.session_libelle,
            enCours: x.session_en_cours,
            scrutinsSolennels: x.scrutins_solennels,
            nonVotesStatutaires: x.non_votes_statutaires,
            participations: x.participations,
            tauxParticipation: x.taux_participation,
            palier: palierRetenue(x.fraction_retenue),
            retenue: x.retenue_scrutins,
        })),
    };
}

export function mapEntityToDeputeRemunerationLigneDTO(e: DeputeRemunerationLigneEntity): DeputeRemunerationLigneDTO {
    return {
        uid: e.depute_uid,
        nom: e.depute_full_name ?? e.depute_uid,
        groupeCode: e.depute_groupe_code,
        brutMensuelMoyen: e.brut_mensuel_moyen,
        brutMensuel: e.brut_mensuel,
        retenuesTotal: e.retenues_total,
        indemnitesSpecialesMensuelles: e.indemnites_speciales_mensuelles,
        ecartMensuelMoyen: e.mois_mandat > 0 ? arrondi((e.indemnites_speciales_total - e.retenues_total) / e.mois_mandat) : 0,
        fonctions: e.fonctions_actuelles,
        enMandat: e.en_mandat,
    };
}

export function mapEntityToDeputeParticipationSessionDTO(e: DeputeParticipationSessionEntity): DeputeParticipationSessionDTO {
    return {
        uid: e.depute_uid,
        nom: e.depute_full_name ?? e.depute_uid,
        groupeCode: e.depute_groupe_code,
        session: e.session_libelle,
        votes: e.votes,
        participations: e.participations,
        taux: pourcentage(e.participations, e.votes),
        ecart: e.participations - seuilsParticipation(e.votes).sansRetenue,
        zone: zoneSeuil(e.participations, e.votes),
    };
}

export function mapEntityToGroupeRemunerationDTO(e: GroupeRemunerationEntity): GroupeRemunerationDTO {
    return {
        groupeCode: e.groupe_code,
        groupeLabel: e.groupe_label ?? e.groupe_code,
        nbDeputes: e.nb_deputes,
        brutMensuelMoyen: e.brut_mensuel_moyen,
        indemnitesSpecialesMensuellesMoyennes: e.indemnites_speciales_mensuelles_moyennes,
        retenueMensuelleMoyenne: e.retenue_mensuelle_moyenne,
        nbDeputesAvecRetenue: e.nb_deputes_avec_retenue,
        brutTotal: e.brut_total,
        retenuesTotal: e.retenues_total,
    };
}

export function mapEntityToAssembleeRemunerationDTO({ synthese: s, sessions, seuil }: AssembleeRemunerationDetailEntity): AssembleeRemunerationDTO {
    return {
        legislature: s.legislature,
        nbDeputes: s.nb_deputes,
        brutTotal: s.brut_total,
        indemnitesSpecialesTotal: s.indemnites_speciales_total,
        retenuesTotal: s.retenues_total,
        brutMensuelMoyen: s.brut_mensuel_moyen,
        retenueMensuelleMoyenne: s.retenue_mensuelle_moyenne,
        brutMensuelMin: s.brut_mensuel_min,
        brutMensuelMedian: s.brut_mensuel_median,
        brutMensuelMax: s.brut_mensuel_max,
        nbDeputesAvecRetenue: s.nb_deputes_avec_retenue,
        nbDeputesAvecFonction: s.nb_deputes_avec_fonction,
        sessions: sessions.map((x) => ({
            session: x.session_libelle,
            enCours: x.session_en_cours,
            scrutinsSolennels: x.scrutins_solennels,
            nbDeputes: x.nb_deputes,
            nbDeputesRetenueTiers: x.nb_deputes_retenue_tiers,
            nbDeputesRetenueDeuxTiers: x.nb_deputes_retenue_deux_tiers,
            tauxParticipationMoyen: x.taux_participation_moyen,
            retenuesTotal: x.retenues_total,
        })),
        repartitionSeuil: seuil.map((x) => ({
            ecart: x.ecart,
            nbCas: x.nb_cas,
            part: pourcentage(x.nb_cas, x.nb_cas_legislature),
        })),
    };
}

export function mapEntityToDeputeSimulationSessionDTO(e: DeputeSimulationSessionEntity): DeputeSimulationSessionDTO {
    return {
        uid: e.depute_uid,
        nom: e.depute_full_name ?? e.depute_uid,
        groupeCode: e.depute_groupe_code,
        session: e.session_libelle,
        votesSolennels: e.votes_solennels,
        participationsSolennels: e.participations_solennels,
        tauxSolennels: pourcentage(e.participations_solennels, e.votes_solennels),
        votes: e.votes,
        participations: e.participations,
        taux: pourcentage(e.participations, e.votes),
        palier: palierRetenue(e.fraction_retenue),
        palierSimule: palierRetenue(e.fraction_retenue_simulee),
    };
}

export function mapEntityToRemunerationSimulationDTO({ synthese: s, points }: RemunerationSimulationDetailEntity): Omit<RemunerationSimulationDTO, "sessions"> {
    return {
        legislature: s.legislature,
        nbCas: s.nb_cas,
        reel: {
            nbCasRetenue: s.nb_cas_retenue,
            partRetenue: pourcentage(s.nb_cas_retenue, s.nb_cas),
            nbCasRetenueDeuxTiers: s.nb_cas_retenue_deux_tiers,
            partRetenueDeuxTiers: pourcentage(s.nb_cas_retenue_deux_tiers, s.nb_cas),
            tauxMoyen: s.taux_solennels_moyen,
            nbDeputesAvecRetenue: s.nb_deputes_avec_retenue,
            retenuesTotal: s.retenues_total,
        },
        simule: {
            nbCasRetenue: s.nb_cas_retenue_simulee,
            partRetenue: pourcentage(s.nb_cas_retenue_simulee, s.nb_cas),
            nbCasRetenueDeuxTiers: s.nb_cas_retenue_deux_tiers_simulee,
            partRetenueDeuxTiers: pourcentage(s.nb_cas_retenue_deux_tiers_simulee, s.nb_cas),
            tauxMoyen: s.taux_participation_moyen,
            nbDeputesAvecRetenue: s.nb_deputes_avec_retenue_simulee,
            retenuesTotal: s.retenues_simulees_total,
        },
        points: points.map(mapEntityToDeputeSimulationSessionDTO),
    };
}