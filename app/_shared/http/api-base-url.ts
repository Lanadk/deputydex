/** Adresse de deputydex-api vue depuis le serveur Next ; par défaut, celle d'un poste de développement. */
export function apiBaseUrl(): string {
    let url = process.env.DEPUTYDEX_API_URL || "http://127.0.0.1:4000";
    while (url.endsWith("/")) url = url.slice(0, -1);
    return url;
}
