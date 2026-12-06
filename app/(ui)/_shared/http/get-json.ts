import { internalBaseUrl } from "@/app/_shared/http/internal-base-url";

/** Tout objet qui valide une donnée inconnue et la renvoie typée (compatible avec un schéma zod). */
export type JsonSchema<T> = { parse(data: unknown): T };

export type GetJsonOptions<T> = {
    /** Début du message de l'erreur levée si la réponse n'est pas 2xx (l'URL et le statut y sont ajoutés). */
    errorMessage: string;
    schema?: JsonSchema<T>;
    signal?: AbortSignal;
};

/**
 * Les gateways appellent des URLs relatives (`/api/...`), que seul le navigateur
 * sait résoudre. Côté serveur (préchauffage du cache), elles visent le serveur lui-même.
 */
function resolveUrl(url: string): string {
    return typeof window === "undefined" && url.startsWith("/") ? `${internalBaseUrl()}${url}` : url;
}

async function request<T>(url: string, { errorMessage, schema, signal }: GetJsonOptions<T>, notFoundAsNull: boolean): Promise<T | null> {
    const target = resolveUrl(url);
    const res = await (signal ? fetch(target, { signal }) : fetch(target));
    if (notFoundAsNull && res.status === 404) return null;
    if (!res.ok) throw new Error(`${errorMessage} (GET ${url} → ${res.status})`);

    const data: unknown = await res.json();
    return schema ? schema.parse(data) : (data as T);
}

/**
 * GET d'une route API, réponse JSON. Lève une `Error` portant l'URL et le statut
 * HTTP si la réponse n'est pas 2xx ; valide le corps avec `schema` s'il est fourni.
 */
export async function getJson<T>(url: string, options: GetJsonOptions<T>): Promise<T> {
    return request(url, options, false) as Promise<T>;
}

/** Comme `getJson`, mais un 404 (entité absente) donne `null` au lieu d'une erreur. */
export async function getJsonOrNull<T>(url: string, options: GetJsonOptions<T>): Promise<T | null> {
    return request(url, options, true);
}
