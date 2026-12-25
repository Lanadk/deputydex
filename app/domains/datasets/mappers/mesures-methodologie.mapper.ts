import type { MesuresLegislatureDTO, MesuresMethodologieDTO } from "@/app/domains/datasets/dto/mesures-methodologie.dto";
import type { MesuresLegislatureEntity, SeuilScoreEntity } from "@/app/domains/datasets/entities/mesures-methodologie.entity";

const toLegislatureDTO = (e: MesuresLegislatureEntity): MesuresLegislatureDTO => ({
    legislature: e.legislature,
    donneesAu: e.donnees_au?.toISOString().slice(0, 10) ?? null,
    effectifMoyen: e.effectif_moyen,
    tauxPresence: e.taux_presence,
    tauxParticipationScrutins: e.taux_participation_scrutins,
    votesExprimes: e.votes_exprimes,
    votesParDelegation: e.votes_par_delegation,
    joursSeanceSansScrutin: e.jours_seance_sans_scrutin,
    orateursMoyensSansScrutin: e.orateurs_moyens_sans_scrutin,
    presenceMediane: e.presence_mediane,
    presenceMin: e.presence_min,
    presenceMax: e.presence_max,
    joursAnnoncesNonTenus: e.jours_annonces_non_tenus,
    positionsPubliees: e.positions_publiees,
    positionsContredites: e.positions_contredites,
});

export const toMesuresMethodologieDTO = (mesures: MesuresLegislatureEntity[], seuils: SeuilScoreEntity[]): MesuresMethodologieDTO => ({
    legislatures: mesures.map(toLegislatureDTO),
    seuilsScore: Object.fromEntries(seuils.map((s) => [s.theme, s.seuil])),
});
