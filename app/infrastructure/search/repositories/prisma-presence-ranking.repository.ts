import "server-only";

import { Prisma } from "@/app/infrastructure/db/generated/prisma";
import { prisma } from "@/app/infrastructure/db/prisma/prisma";
import type { PresenceRateEntity } from "@/app/domains/search/entities/presence-rate.entity";
import type {
    IPresenceRankingRepository,
    PresencePeriod,
} from "@/app/domains/search/repositories/IPresenceRankingRepository";

/** Les lignes des vues de présence : par année civile (toutes législatures), ou par législature. */
function source(period: PresencePeriod): Prisma.Sql {
    return "year" in period
        ? Prisma.sql`agg_deputes_presence_annuelle p
              WHERE p.type_periode = 'civile' AND p.periode = ${String(period.year)} AND p.legislature IS NULL`
        : Prisma.sql`agg_deputes_presence p WHERE p.legislature = ${period.legislature}`;
}

/** Les mandats de la période : ceux de la législature, ou ceux qui recouvrent l'année civile. */
function duringPeriod(period: PresencePeriod): Prisma.Sql {
    return "year" in period
        ? Prisma.sql`b.date_debut <= make_date(${period.year}::int, 12, 31)
                 AND (b.date_fin IS NULL OR b.date_fin >= make_date(${period.year}::int, 1, 1))`
        : Prisma.sql`b.legislature = ${period.legislature}`;
}

export const prismaPresenceRankingRepository: IPresenceRankingRepository = {
    async getLegislatures() {
        try {
            const rows = await prisma.$queryRaw<{ legislature: number }[]>`
                SELECT DISTINCT legislature::int AS "legislature" FROM agg_deputes_presence WHERE legislature IS NOT NULL
            `;
            return rows.map((row) => row.legislature);
        } catch (error) {
            throw new Error("Failed to read the legislatures", { cause: error });
        }
    },

    async getRates(period) {
        const legislature = "legislature" in period ? period.legislature : null;
        try {
            return await prisma.$queryRaw<PresenceRateEntity[]>`
                WITH rates AS (
                    SELECT p.acteur_uid, p.jours_attendus, p.taux_presence, p.taux_participation_scrutins
                    FROM ${source(period)}
                )
                SELECT r.acteur_uid AS "uid", a.prenom AS "firstName", a.nom AS "lastName",
                       r.jours_attendus::int AS "expectedDays",
                       r.taux_presence::float AS "presence",
                       r.taux_participation_scrutins::float AS "participation",
                       (SELECT g.code
                          FROM acteurs_groupes m
                          JOIN ref_groupes g
                            ON g.groupe_id = m.groupe_id AND g.groupe_legislature = m.groupe_legislature
                         WHERE m.acteur_uid = r.acteur_uid
                           AND (${legislature}::int IS NULL OR m.groupe_legislature = ${legislature}::int)
                         ORDER BY m.date_debut DESC, g.code
                         LIMIT 1) AS "groupCode",
                       EXISTS (SELECT 1
                                 FROM mandats b
                                WHERE b.acteur_uid = r.acteur_uid
                                  AND b.type_organe = 'BUREAU'
                                  AND b.code_qualite = 'Président'
                                  AND ${duringPeriod(period)}) AS "presidedAssembly"
                FROM rates r
                JOIN acteurs a ON a.uid = r.acteur_uid
            `;
        } catch (error) {
            throw new Error("Failed to read presence rates", { cause: error });
        }
    },
};
