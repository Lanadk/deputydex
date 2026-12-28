import { normalizeForSearch } from "@/app/_shared/utils/string";

const PASSAGE_WORDS = 45;
/** Un seul mot commun ne rapproche pas une phrase d'un passage. */
const MIN_SHARED = 2;

/** Les mots qui portent le sens, et les nombres. */
const termsOf = (text: string) =>
    normalizeForSearch(text).split(/[^\p{L}\p{N}]+/u).filter((term) => term.length > 4 || /\d/.test(term));

/**
 * Le passage le plus proche de ce que dit la réponse, parmi les textes donnés au
 * modèle. `null` si aucun ne s'en approche : mieux vaut rien qu'un extrait au hasard.
 */
export function passageOf(texts: string[], cited: string): string | null {
    const wanted = new Set(termsOf(cited));
    let best: { score: number; passage: string } | null = null;
    for (const text of texts) {
        const words = text.split(/\s+/).filter(Boolean);
        const terms = words.map((word) => termsOf(word).filter((term) => wanted.has(term)));
        const lastStart = Math.max(0, words.length - PASSAGE_WORDS);
        for (let start = 0; start <= lastStart; start++) {
            const end = start + PASSAGE_WORDS;
            const shared = new Set(terms.slice(start, end).flat()).size;
            if (lastStart > 0 && shared < MIN_SHARED) continue;
            // À égalité, un passage qui commence avec une phrase se lit mieux.
            const score = shared + (start === 0 || /[.!?…]$/.test(words[start - 1] ?? "") ? 0.5 : 0);
            if (best && score <= best.score) continue;
            best = { score, passage: `${start > 0 ? "… " : ""}${words.slice(start, end).join(" ")}${end < words.length ? " …" : ""}` };
        }
    }
    return best?.passage || null;
}
