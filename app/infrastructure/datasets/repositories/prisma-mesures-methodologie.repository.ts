import "server-only";

import { prisma } from "@/app/infrastructure/db/prisma/prisma";
import type { MesuresLegislatureEntity, SeuilScoreEntity } from "@/app/domains/datasets/entities/mesures-methodologie.entity";
import type { IMesuresMethodologieRepository } from "@/app/domains/datasets/repositories/IMesuresMethodologieRepository";

export const prismaMesuresMethodologieRepository: IMesuresMethodologieRepository = {
    async getMesures() {
        try {
            return await prisma.$queryRaw<MesuresLegislatureEntity[]>`
                SELECT legislature, donnees_au,
                       effectif_moyen::float8, taux_presence::float8, taux_participation_scrutins::float8,
                       votes_exprimes::int, votes_par_delegation::int,
                       jours_seance_sans_scrutin, orateurs_moyens_sans_scrutin::float8,
                       presence_mediane::float8, presence_min::float8, presence_max::float8,
                       jours_annonces_non_tenus, positions_publiees, positions_contredites
                FROM agg_methodologie_mesures
            `;
        } catch (error) {
            throw new Error("Failed to fetch methodology figures", { cause: error });
        }
    },
    async getSeuilsScore() {
        try {
            return await prisma.$queryRaw<SeuilScoreEntity[]>`
                SELECT theme, seuil::float8 AS seuil FROM ref_score_themes WHERE poids > 0
            `;
        } catch (error) {
            throw new Error("Failed to fetch score thresholds", { cause: error });
        }
    },
};
