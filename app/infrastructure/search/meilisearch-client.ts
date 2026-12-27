import "server-only";

const TIMEOUT_MS = 3000;

/** Clé de recherche seule, lue côté serveur : le navigateur ne parle jamais au moteur. */
function readConfig() {
    const url = process.env.MEILI_URL;
    const key = process.env.MEILI_SEARCH_KEY;
    if (!url || !key)
        throw new Error("Search engine is not configured", { cause: "MEILI_URL or MEILI_SEARCH_KEY is missing" });
    return { url, key };
}

/** `POST /indexes/{index}/search` ; lève si le moteur est injoignable ou refuse. */
export async function searchIndex<T>(index: string, request: Record<string, unknown>): Promise<T> {
    const { url, key } = readConfig();
    const response = await fetch(`${url}/indexes/${index}/search`, {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify(request),
        cache: "no-store",
        signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) {
        throw new Error(`Search engine answered ${response.status}`, { cause: await response.text() });
    }
    return (await response.json()) as T;
}
