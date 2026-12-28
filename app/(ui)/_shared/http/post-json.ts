/** POST JSON vers une route API, réponse JSON. Lève une `Error` portant l'URL et le statut si la réponse n'est pas 2xx. */
export async function postJson<T>(url: string, body: unknown, { errorMessage }: { errorMessage: string }): Promise<T> {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!res.ok) throw new Error(`${errorMessage} (POST ${url} → ${res.status})`);
    return (await res.json()) as T;
}
