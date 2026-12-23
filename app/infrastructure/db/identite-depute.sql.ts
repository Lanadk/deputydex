import "server-only";

import { Prisma } from "@/app/infrastructure/db/generated/prisma";

/**
 * Jointures donnant la photo (`photo.photo_path`) et le groupe (`grp.groupe_code`)
 * d'un acteur sur une législature. Sans ligne pour qui n'est pas député.
 */
export function jointuresIdentite(acteurUid: Prisma.Sql, legislature: Prisma.Sql): Prisma.Sql {
    return Prisma.sql`
        LEFT JOIN LATERAL (
            SELECT NULLIF(photo_path, 'null') AS photo_path
            FROM ref_acteurs_photos
            WHERE acteur_uid = ${acteurUid}
            ORDER BY legislature DESC
            LIMIT 1
        ) photo ON true
        LEFT JOIN LATERAL (
            SELECT rg.code AS groupe_code
            FROM acteurs_groupes ag
            JOIN ref_groupes rg
              ON rg.groupe_id = ag.groupe_id
             AND rg.groupe_legislature = ag.groupe_legislature
            WHERE ag.acteur_uid = ${acteurUid}
              AND ag.groupe_legislature = ${legislature}
            ORDER BY (rg.code IN ('NI', 'NI-17'))::int, ag.date_fin DESC NULLS FIRST, ag.date_debut DESC
            LIMIT 1
        ) grp ON true
    `;
}
