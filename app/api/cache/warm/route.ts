import { after, NextResponse } from "next/server";
import { checkRevalidateAccess } from "@/app/_shared/cache/revalidate.guard";
import { allowCacheWarmAgain, finishCacheWarm, tryStartCacheWarm } from "@/app/_shared/cache/cache-warm.gate";
import { warmPagesCache } from "@/app/(ui)/_shared/cache-warm/cache-warm-pages";

/**
 * POST /api/cache/warm — préchauffe le cache serveur des pages du menu.
 *
 * Appelé par deputydex-data juste après avoir vidé le cache (fin de l'import
 * quotidien), et par un cron du matin en filet de sécurité. Répond tout de
 * suite ; le préchauffage tourne ensuite et écrit son bilan dans les logs.
 * Au plus un par jour (voir `cache-warm.gate.ts`). Accès : voir `revalidate.guard.ts`.
 */
export async function POST(req: Request): Promise<Response> {
    const access = checkRevalidateAccess(req.headers, process.env.REVALIDATE_SECRET);
    if (access === "disabled" || access === "public") {
        return NextResponse.json({ error: "Not Found" }, { status: 404 });
    }
    if (access === "unauthorized") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decision = tryStartCacheWarm(new Date());
    if (decision !== "start") {
        return NextResponse.json({ started: false, reason: decision });
    }

    after(async () => {
        try {
            const { total, failures, durationMs } = await warmPagesCache();
            console.info(`[cache-warm] ${total} appels, ${failures.length} en échec, en ${Math.round(durationMs / 1000)} s`);
            for (const { label, error } of failures) console.warn(`[cache-warm] échec ${label} : ${error}`);
        } catch (error) {
            console.error("[cache-warm] préchauffage interrompu", error);
            // Rien n'a été préchauffé : le prochain appel (cron du matin) doit pouvoir réessayer.
            allowCacheWarmAgain();
        } finally {
            finishCacheWarm();
        }
    });

    return NextResponse.json({ started: true }, { status: 202 });
}
