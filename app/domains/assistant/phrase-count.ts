/** Minuscules, sans accents ni ponctuation : deux graphies d'une même expression se valent. */
export const plain = (text: string) =>
    ` ${text
        .toLowerCase()
        .replaceAll("œ", "oe")
        .replaceAll("æ", "ae")
        .normalize("NFKD")
        .replace(/\p{M}/gu, "")
        .replace(/[^\p{L}\p{N}]+/gu, " ")
        .trim()} `;

/** Combien de fois l'expression est dite dans le texte. */
export function countPhrase(text: string, phrase: string): number {
    const wanted = plain(phrase);
    if (!wanted.trim()) return 0;
    const said = plain(text);
    let count = 0;
    // L'espace final d'une occurrence sert de début à la suivante (« non non non »).
    for (let at = said.indexOf(wanted); at !== -1; at = said.indexOf(wanted, at + wanted.length - 1)) count++;
    return count;
}

/** Le passage du texte autour de l'expression ou du premier mot trouvé, sinon son début. */
export function excerpt(text: string, searched: string, length = 400): string {
    if (text.length <= length) return text;
    const lower = text.toLowerCase();
    const terms = [searched, ...searched.split(/\s+/).filter((word) => word.length > 3)];
    const found = terms.map((term) => (term ? lower.indexOf(term.toLowerCase()) : -1)).find((at) => at >= 0) ?? 0;
    const start = Math.max(0, Math.min(found - length / 2, text.length - length));
    return `${start > 0 ? "…" : ""}${text.slice(start, start + length)}${start + length < text.length ? "…" : ""}`;
}
