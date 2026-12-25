import "server-only";

import { prisma } from "@/app/infrastructure/db/prisma/prisma";
import { IGroupeBadgesRepository } from "@/app/domains/groupes/repositories/IGroupeBadgesRepository";
import { GroupeBadgeEntity } from "@/app/domains/groupes/entities/groupe-badge.entity";

export const prismaGroupeBadgesRepository: IGroupeBadgesRepository = {
    async getBadges(code: string): Promise<GroupeBadgeEntity[]> {
        try {
            return await prisma.$queryRaw<GroupeBadgeEntity[]>`
                SELECT r.badge, r.label, r.description, r.shape, r.unit,
                       r.threshold::float8     AS threshold,
                       b.earned_on, b.legislature, b.times_earned, b.history,
                       b.current_value::float8 AS current_value
                FROM ref_groupes_badges r
                         LEFT JOIN agg_groupes_badges b
                                   ON b.badge = r.badge
                                       AND b.groupe_code = ${code}
                ORDER BY r.display_order
            `;
        } catch (error) {
            throw new Error("Failed to fetch groupe badges", { cause: error });
        }
    },
};
