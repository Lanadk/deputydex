import "server-only";

import { prisma } from "@/app/infrastructure/db/prisma/prisma";
import { ILegislaturePariteRepository } from "@/app/domains/legislatures/repositories/ILegislaturePariteRepository";
import { LegislaturePariteMensuelleRow } from "@/app/domains/legislatures/entities/legislature-parite-mensuelle.entity";

export const prismaLegislaturePariteRepository: ILegislaturePariteRepository = {
    async getPariteMensuelle(legislature: number): Promise<LegislaturePariteMensuelleRow[]> {
        try {
            return await prisma.$queryRaw<LegislaturePariteMensuelleRow[]>`
                SELECT date_point, pct_femmes::float, pct_femmes_moyen::float, terminee
                FROM agg_assemblee_parite_mensuelle
                WHERE legislature = ${legislature}
            `;
        } catch (error) {
            throw new Error("Failed to fetch legislature parity", { cause: error });
        }
    },
};
