import { capitalizeFirst } from "@/app/_shared/utils/string";

/**
 * Titre d'un scrutin sur la page de son dossier : sans le nom du texte, qui se répéterait à chaque ligne.
 * « l'amendement n° 3 de M. Un à l'article 2 de la proposition de loi visant à… (première lecture). »
 * devient « L'amendement n° 3 de M. Un à l'article 2 (première lecture) ».
 */
export function shortScrutinTitre(titre: string): string {
    const match = /^(.+?) (?:de la|du) (?:proposition|projet) de (?:loi|résolution)\b.*?( \([^()]*(?:lecture|commission mixte)[^()]*\))?\.?$/i.exec(titre.trim());
    if (!match) return capitalizeFirst(titre);
    const [, objet = "", lecture = ""] = match;
    return capitalizeFirst(/^l['’]ensemble$/i.test(objet) ? `l'ensemble du texte${lecture}` : `${objet}${lecture}`);
}
