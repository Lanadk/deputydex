/** Ce que partagent les listes par thème : les lieux et la forme d'une ligne. */

export const DEPUTE = "Un député";
export const GROUPE = "Un groupe";
export const GROUPES = "Les groupes comparés";
export const ASSEMBLEE = "Toute l'Assemblée";
export const SCRUTIN = "Un scrutin";
export const DEBAT = "Un débat";
export const LEGISLATURE = "Une législature";

/** `[titre, ...clés]`. Pour documenter l'un d'eux, voir `docs/11.BALISES-METHODOLOGIE.md`, puis retirer sa ligne ici. */
export type Ligne = [titre: string, ...sources: string[]];

/** La même série de présence, pour l'Assemblée comme pour une sélection de députés. */
export const moyenne = (nom: string) => [`acteurs.presence-moyenne${nom}`, `legislatures.presence-moyenne${nom}`];

export type ListeDuTheme = Record<string, Ligne[]>;
