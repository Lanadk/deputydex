import { NextResponse } from "next/server";
import { clearApiCache } from "@/app/_shared/cache/clear-api-cache";
import { checkRevalidateAccess } from "@/app/_shared/cache/revalidate.guard";
import { allowCacheWarmAgain } from "@/app/_shared/cache/cache-warm.gate";

/**
 * POST /api/revalidate — vide le cache des données parlementaires de deputydex-api.
 *
 * Appelé par deputydex-data à la fin de l'import quotidien (dernière étape
 * d'`updateAll`), pour que les nouvelles données apparaissent sans attendre
 * l'expiration du TTL ni redéployer. Accès : voir `revalidate.guard.ts`.
 */
export async function POST(req: Request): Promise<Response> {
    const access = checkRevalidateAccess(req.headers, process.env.REVALIDATE_SECRET);
    if (access === "disabled" || access === "public") {
        return NextResponse.json({ error: "Not Found" }, { status: 404 });
    }
    if (access === "unauthorized") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!(await clearApiCache())) {
        return NextResponse.json({ error: "Cache non vidé" }, { status: 502 });
    }
    allowCacheWarmAgain();
    const at = new Date().toISOString();
    console.info(`[revalidate] cache vidé à ${at}`);

    return NextResponse.json({ revalidated: true, at });
}
