export type SegmentDeTexte = { text: string; aside: boolean };

/** Entre parenthèses, les réactions de l'hémicycle notées au compte rendu (« Applaudissements… »). */
const DIDASCALIE = /(\((?:[^()]|\([^()]*\))*(?:[Aa]pplaudi|[Ee]xclamation|\b[Rr]ires?\b|[Pp]rotestation|[Ss]ourires?|[Bb]ruit|[Mm]urmures)(?:[^()]|\([^()]*\))*\))/;

/** Sépare le discours des didascalies, pour les présenter à part. */
export function decouperDidascalies(texte: string): SegmentDeTexte[] {
    // Avec un groupe capturant, `split` alterne discours et didascalie.
    return texte
        .split(DIDASCALIE)
        .map((text, i) => ({ text, aside: i % 2 === 1 }))
        .filter((segment) => segment.text !== "");
}
