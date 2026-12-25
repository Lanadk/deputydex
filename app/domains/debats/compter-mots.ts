import { decouperDidascalies } from "@/app/domains/debats/didascalies";

/** Mots prononcés ou écrits, comptés comme dans `agg_debats_orateurs` : ni didascalies, ni ponctuation isolée. */
export function compterMots(texte: string): number {
    const discours = decouperDidascalies(texte).filter((segment) => !segment.aside).map((segment) => segment.text).join(" ");
    return discours.match(/\S*[\p{L}\p{N}]\S*/gu)?.length ?? 0;
}
