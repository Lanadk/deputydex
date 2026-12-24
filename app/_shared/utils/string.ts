/**
 * Forme comparable d'un texte pour la recherche : sans accents, en minuscules,
 * apostrophe typographique (’) ramenée à l'apostrophe droite, espaces réduits.
 * Ex. « L’Assemblée   Nationale » → "l'assemblee nationale".
 */
export function normalizeForSearch(value: string): string {
    return value
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[’`]/g, "'")
        .toLowerCase()
        .replace(/\s+/g, " ")
        .trim();
}

const NAMED_HTML_ENTITIES: Record<string, string> = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: "\"",
    apos: "'",
    nbsp: " ",
};

/**
 * Convertit un fragment HTML de l'open data AN (ex. `expose_sommaire` d'un
 * amendement : `<p>…l&#x2019;article…</p>`) en texte brut lisible — balises
 * retirées, entités numériques et usuelles décodées, espaces normalisés.
 * Pas un sanitizer : le résultat est destiné à être affiché comme texte.
 */
export function htmlToPlainText(html: string): string {
    return html
        .replace(/<br\s*\/?>/gi, " ")
        .replace(/<\/(p|div|li)>/gi, " ")
        // [^<>] et non [^>] : un « < » non fermé ne fait plus parcourir tout le reste du texte.
        .replace(/<[^<>]*>/g, "")
        .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(Number.parseInt(hex, 16)))
        .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(Number.parseInt(dec, 10)))
        .replace(/&([a-z]+);/gi, (match, name: string) => NAMED_HTML_ENTITIES[name.toLowerCase()] ?? match)
        .replace(/\s+/g, " ")
        .trim();
}

/** `htmlToPlainText` en gardant les paragraphes (`<br>`, `</p>`…), un par ligne. */
export function htmlToParagraphs(html: string): string {
    return html
        .split(/<br\s*\/?>|<\/(?:p|div|li)>/i)
        .map(htmlToPlainText)
        .filter(Boolean)
        .join("\n");
}

/** Met en majuscule la première lettre (ex. "rapporteur pour avis" → "Rapporteur pour avis"). */
export function capitalizeFirst(value: string): string {
    return value.charAt(0).toUpperCase() + value.slice(1);
}

/**
 * Initiales d'une personne, pour remplacer une photo absente : première lettre du
 * premier et du dernier mot (« Laurence Gardet » → "LG", « Yaël Braun-Pivet » → "YB"),
 * les deux premières lettres d'un nom en un seul mot.
 */
export function initiales(nomComplet: string): string {
    const mots = nomComplet.trim().split(/\s+/).filter(Boolean);
    const [premier] = mots;
    const dernier = mots.at(-1);
    if (premier === undefined || dernier === undefined) return "";
    const lettres = mots.length === 1 ? premier.slice(0, 2) : premier.charAt(0) + dernier.charAt(0);
    return lettres.toLocaleUpperCase("fr-FR");
}