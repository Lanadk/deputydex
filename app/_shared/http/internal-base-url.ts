/**
 * Adresse du serveur Next vue depuis lui-même, pour qu'il ouvre ses propres
 * pages (préchauffage du cache). Même port que `next start` / `server.js`.
 */
export function internalBaseUrl(): string {
    return `http://127.0.0.1:${process.env.PORT ?? "3000"}`;
}
