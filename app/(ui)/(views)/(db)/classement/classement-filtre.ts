import { normalizeForSearch } from "@/app/_shared/utils/string";

export const TAILLE_PAGE_CLASSEMENT = 50;

export type VueClassement = "deputes" | "groupes";

export function parseVueClassement(value: string | null): VueClassement {
    return value === "groupes" ? "groupes" : "deputes";
}

/** Lignes dont le libellé contient la recherche (sans accents ni casse) ; l'ordre du classement est conservé. */
export function filtrerClassement<T>(lignes: readonly T[], recherche: string, libelle: (ligne: T) => string): T[] {
    const terme = normalizeForSearch(recherche);
    if (terme === "") return [...lignes];
    return lignes.filter((ligne) => normalizeForSearch(libelle(ligne)).includes(terme));
}

/** Page (à partir de 1) où se trouve la ligne `cle`, ou `null` si elle n'est pas dans la liste. */
export function pageDeLigne<T>(lignes: readonly T[], cle: string, getCle: (ligne: T) => string, taillePage: number): number | null {
    const index = lignes.findIndex((ligne) => getCle(ligne) === cle);
    return index < 0 ? null : Math.floor(index / taillePage) + 1;
}
