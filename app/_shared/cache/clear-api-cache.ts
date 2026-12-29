import "server-only";

import { apiBaseUrl } from "@/app/_shared/http/api-base-url";

/** Vide le cache de deputydex-api ; `false` si ce n'est pas fait (la raison est journalisée). */
export async function clearApiCache(): Promise<boolean> {
    try {
        const res = await fetch(`${apiBaseUrl()}/api/revalidate`, {
            method: "POST",
            headers: { authorization: `Bearer ${process.env.REVALIDATE_SECRET}` },
        });
        if (!res.ok) console.error(`[revalidate] deputydex-api a répondu ${res.status}`);
        return res.ok;
    } catch (error) {
        console.error("[revalidate] deputydex-api injoignable", error);
        return false;
    }
}
