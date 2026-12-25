import "server-only";

import { prisma } from "@/app/infrastructure/db/prisma/prisma";
import { IDeputeBadgesRepository } from "@/app/domains/deputes/repositories/IDeputeBadgesRepository";
import { DeputeBadgeEntity } from "@/app/domains/deputes/entities/depute-badge.entity";

export const prismaDeputeBadgesRepository: IDeputeBadgesRepository = {
    async getBadges(uid: string): Promise<DeputeBadgeEntity[]> {
        try {
            return await prisma.$queryRaw<DeputeBadgeEntity[]>`
                SELECT r.badge, r.label, r.description, r.shape, r.unit,
                       r.threshold::float8     AS threshold,
                       b.earned_on, b.legislature, b.times_earned, b.history,
                       b.current_value::float8 AS current_value
                FROM ref_deputes_badges r
                         LEFT JOIN agg_deputes_badges b
                                   ON b.badge = r.badge
                                       AND b.acteur_uid = ${uid}
                ORDER BY r.display_order
            `;
        } catch (error) {
            throw new Error("Failed to fetch depute badges", { cause: error });
        }
    },
};
