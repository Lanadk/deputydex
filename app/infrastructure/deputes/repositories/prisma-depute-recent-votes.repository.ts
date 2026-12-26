"server-only";

import { IDeputeRecentVotesRepository } from "@/app/domains/deputes/repositories/IDeputeRecentVotesRepository";
import { DeputeRecentVoteEntity } from "@/app/domains/deputes/entities/depute-recent-vote.entity";
import { prisma } from "@/app/infrastructure/db/prisma/prisma";

export const prismaDeputeRecentVotesRepository: IDeputeRecentVotesRepository = {
    async getDeputeRecentVotes(uid: string, legislature: number, limit: number): Promise<DeputeRecentVoteEntity[]> {
        return prisma.$queryRaw<DeputeRecentVoteEntity[]>`
            SELECT
                s.uid               AS scrutin_uid,
                s.numero            AS scrutin_numero,
                s.titre,
                s.date_scrutin,
                vd.position,
                gp.position           AS groupe_position,
                gp.position_reference AS groupe_position_reference
            FROM votes_deputes vd
            JOIN scrutins s
                ON s.uid = vd.scrutin_uid
               AND s.legislature_snapshot = ${legislature}
            LEFT JOIN mv_scrutins_groupes_positions gp
                ON gp.scrutin_uid = vd.scrutin_uid
               AND gp.groupe_id = vd.groupe_id
            WHERE vd.depute_id = ${uid}
            ORDER BY s.date_scrutin DESC NULLS LAST
            LIMIT ${limit}
        `;
    },
};
