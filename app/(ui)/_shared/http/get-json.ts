/** Tout objet qui valide une donnée inconnue et la renvoie typée (compatible avec un schéma zod). */
export type JsonSchema<T> = { parse(data: unknown): T };

export type GetJsonOptions<T> = {
    /** Début du message de l'erreur levée si la réponse n'est pas 2xx (l'URL et le statut y sont ajoutés). */
    errorMessage: string;
    schema?: JsonSchema<T>;
};

/**
 * GET d'une route API, réponse JSON. Lève une `Error` portant l'URL et le statut
 * HTTP si la réponse n'est pas 2xx ; valide le corps avec `schema` s'il est fourni.
 */
export async function getJson<T>(url: string, { errorMessage, schema }: GetJsonOptions<T>): Promise<T> {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${errorMessage} (GET ${url} → ${res.status})`);

    const data: unknown = await res.json();
    return schema ? schema.parse(data) : (data as T);
}
