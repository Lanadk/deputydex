import "server-only";

import { prisma } from "@/app/infrastructure/db/prisma/prisma";
import { IGroupeVotesBilanRepository } from "@/app/domains/groupes/repositories/IGroupeVotesBilanRepository";
import { GroupeVotesBilanEntity } from "@/app/domains/groupes/entities/groupe-votes-bilan.entity";

export const prismaGroupeVotesBilanRepository: IGroupeVotesBilanRepository = {
    async getBilan(code: string, legislature: number): Promise<GroupeVotesBilanEntity | null> {
        try {
            const rows = await prisma.$queryRaw<GroupeVotesBilanEntity[]>`
                SELECT vb.code AS groupe_code,
                       vb.libelle AS groupe_label,
                       vb.nb_scrutins,
                       vb.nb_scrutins_participes,
                       vb.nb_pour,
                       vb.nb_contre,
                       vb.nb_abstentions,
                       vb.nb_non_votants,
                       vb.nb_absents
                FROM agg_groupes_stats_votes_bilan vb
                WHERE vb.code = ${code}
                  AND vb.legislature = ${legislature}
                LIMIT 1
            `;
            return rows[0] ?? null;
        } catch (error) {
            throw new Error("Failed to fetch groupe votes bilan", { cause: error });
        }
    },

    async getBilanParGroupe(legislature: number): Promise<GroupeVotesBilanEntity[]> {
        // Même périmètre que getPositionsVoteParGroupe : la vue garde les groupes
        // renommés/dissous en cours de législature (votes historiques) — JOIN sur
        // l'effectif COURANT ; TBD et non-inscrits (NI-16, NI-17, NI) exclus.
        try {
            return await prisma.$queryRaw<GroupeVotesBilanEntity[]>`
                SELECT vb.code AS groupe_code,
                       vb.libelle AS groupe_label,
                       vb.nb_scrutins,
                       vb.nb_scrutins_participes,
                       vb.nb_pour,
                       vb.nb_contre,
                       vb.nb_abstentions,
                       vb.nb_non_votants,
                       vb.nb_absents
                FROM agg_groupes_stats_votes_bilan vb
                JOIN agg_groupes_effectifs_legislature agel
                    ON agel.groupe_id = vb.groupe_id
                   AND agel.legislature = vb.legislature
                WHERE vb.legislature = ${legislature}
                  AND vb.code <> 'TBD'
                  AND vb.code NOT LIKE 'NI%'
                  AND agel.nb_acteurs_photo > 0
            `;
        } catch (error) {
            throw new Error("Failed to fetch groupes votes bilan", { cause: error });
        }
    },
};
