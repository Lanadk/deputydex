export const DEFAULT_LOCALE = "fr-FR";

/**
 * Nombre formaté selon `locale`, entre `min` et `max` décimales
 * — ex. `formatNombre(57, { min: 1, max: 1 })` → « 57,0 » en fr-FR.
 */
export function formatNombre(
    valeur: number,
    { min = 0, max, locale = DEFAULT_LOCALE }: { min?: number; max: number; locale?: string },
): string {
    return valeur.toLocaleString(locale, { minimumFractionDigits: min, maximumFractionDigits: max });
}

/** Minuit UTC du jour d'une date ISO (« 2024-07-18 » ou « 2024-07-18T00:00:00.000Z »). */
const jourUtc = (iso: string) => new Date(`${iso.slice(0, 10)}T00:00:00Z`);

/** Un jour (date ISO) au format court de `locale` (« 18/07/2024 » en fr-FR), sans glissement selon le fuseau du lecteur. */
export function formatJour(iso: string, locale: string = DEFAULT_LOCALE): string {
    return jourUtc(iso).toLocaleDateString(locale, { timeZone: "UTC" });
}

/**
 * Initiales d'une personne, pour remplacer une photo absente : première lettre du
 * premier et du dernier mot (« Laurence Gardet » → "LG", « Yaël Braun-Pivet » → "YB"),
 * les deux premières lettres d'un nom en un seul mot.
 */
export function initiales(nomComplet: string, locale: string = DEFAULT_LOCALE): string {
    const mots = nomComplet.trim().split(/\s+/).filter(Boolean);
    const [premier] = mots;
    const dernier = mots.at(-1);
    if (premier === undefined || dernier === undefined) return "";
    const lettres = mots.length === 1 ? premier.slice(0, 2) : premier.charAt(0) + dernier.charAt(0);
    return lettres.toLocaleUpperCase(locale);
}
