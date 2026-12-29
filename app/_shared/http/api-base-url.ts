/** Adresse de deputydex-api vue depuis le serveur Next ; par défaut, celle d'un poste de développement. */
export function apiBaseUrl(): string {
    return (process.env.DEPUTYDEX_API_URL || "http://127.0.0.1:4000").replace(/\/+$/, "");
}
