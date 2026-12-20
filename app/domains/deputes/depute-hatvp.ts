/**
 * Lien vers la déclaration d'un député sur le site de la HATVP (Haute Autorité pour la
 * transparence de la vie publique), tel que fourni par l'open data de l'Assemblée nationale.
 * Une valeur vide ou qui n'est pas une URL https est ignorée : le lien est affiché tel quel dans la fiche.
 */
export function normalizeHatvpUrl(raw: string | null | undefined): string | null {
    const value = raw?.trim();
    if (!value) return null;
    try {
        const url = new URL(value);
        return url.protocol === "https:" ? url.toString() : null;
    } catch {
        return null;
    }
}
