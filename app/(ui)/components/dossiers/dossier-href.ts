import { LEGISLATURE_PARAM } from "@/app/_shared/legislature/legislature-link";

export const DOSSIER_ONGLETS = ["resume", "scrutins", "amendements", "debats"] as const;
export type DossierOnglet = (typeof DOSSIER_ONGLETS)[number];

export const ONGLET_PARAM = "onglet";
/** Ancre des onglets : un lien vers une liste y descend, sous l'en-tête et la frise. */
export const ONGLETS_ID = "onglets";

/** La page d'un dossier législatif. Son adresse suffit : un dossier n'a qu'une législature. */
export const dossierHref = (dossierUid: string): string => `/dossiers/${encodeURIComponent(dossierUid)}`;

/** Une de ses listes, éventuellement déjà filtrée. */
export function dossierOngletHref(
    dossierUid: string, onglet: Exclude<DossierOnglet, "resume">, filters: { instance?: string; groupe?: string; legislature?: number } = {}
): string {
    const { legislature, ...others } = filters;
    const params = new URLSearchParams({ [ONGLET_PARAM]: onglet, ...others, ...(legislature ? { [LEGISLATURE_PARAM]: String(legislature) } : {}) });
    return `${dossierHref(dossierUid)}?${params}#${ONGLETS_ID}`;
}
