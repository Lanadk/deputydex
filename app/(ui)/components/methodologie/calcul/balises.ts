/**
 * Première et dernière ligne (à partir de 1) du passage, entre ses balises. Rien
 * n'est deviné : sans une ouverture et une fermeture, une seule fois chacune, on
 * ne surligne pas.
 */
export function lignesDuPassage(sql: string, nom: string): [number, number] | null {
    const lignes = sql.split("\n").map((l) => l.trim());
    const positions = (balise: string) => lignes.flatMap((l, i) => (l === balise ? [i] : []));
    // Commentaire SQL (`--`) ou TypeScript (`//`).
    const balises = (balise: string) => [...positions(`-- ${balise}`), ...positions(`// ${balise}`)].sort((a, b) => a - b);
    const [debut, autreDebut] = balises(`[etape:${nom}]`);
    const [fin, autreFin] = balises(`[/etape:${nom}]`);
    if (debut === undefined || fin === undefined || autreDebut !== undefined || autreFin !== undefined) return null;
    return fin > debut + 1 ? [debut + 2, fin] : null;
}
