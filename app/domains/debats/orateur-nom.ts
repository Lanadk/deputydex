/** Libellé qui ne nomme personne : « M. le ministre », « Mme la rapporteure ». */
export const estLibelleGenerique = (libelle: string) => /^(M\.|Mme) (le|la) /i.test(libelle);

/** Le libellé sans civilité ni sigle de groupe (un libellé générique garde sa civilité). */
export const nomSansCivilite = (libelle: string) =>
    libelle.replace(/^(M\.|Mme) (?!l[ea] )/, "").replace(/\s*\([^()]{1,20}\)(?=,|$)/, "");

/** Le nom seul, sans la fonction qui le suit après une virgule. */
export const nomOrateur = (libelle: string) => nomSansCivilite(libelle).replace(/,.*$/, "");
