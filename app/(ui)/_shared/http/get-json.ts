/** Tout objet qui valide une donnée inconnue et la renvoie typée (compatible avec un schéma zod). */
export type JsonSchema<T> = { parse(data: unknown): T };

export type GetJsonOptions<T> = {
    /** Début du message de l'erreur levée si la réponse n'est pas 2xx (l'URL et le statut y sont ajoutés). */
    errorMessage: string;
    schema?: JsonSchema<T>;
    signal?: AbortSignal;
};

async function request<T>(url: string, { errorMessage, schema, signal }: GetJsonOptions<T>, notFoundAsNull: boolean): Promise<T | null> {
    const res = await (signal ? fetch(url, { signal }) : fetch(url));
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
