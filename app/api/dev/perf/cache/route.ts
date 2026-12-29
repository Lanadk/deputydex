import { NextResponse } from "next/server";
import { clearApiCache } from "@/app/_shared/cache/clear-api-cache";
import { DEV_PERF_ENABLED } from "@/app/_shared/dev-perf/dev-perf.config";
import { isLocalRequest } from "@/app/_shared/dev-perf/dev-perf.guard";

/**
 * Outil de perf (dev seulement) : vide le cache de deputydex-api, pour mesurer
 * une page « cache froid » puis « cache chaud ».
 * 404 sans NEXT_PUBLIC_DEV_PERF=true (donc en production), et pour toute
 * requête qui ne vient pas de la machine elle-même (voir dev-perf.guard).
 */
export async function DELETE(req: Request): Promise<Response> {
    if (!DEV_PERF_ENABLED || !isLocalRequest(req.headers)) {
        return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    }
    return new NextResponse(null, { status: (await clearApiCache()) ? 204 : 502 });
}
