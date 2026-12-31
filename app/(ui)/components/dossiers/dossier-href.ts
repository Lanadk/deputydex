import { withLegislature } from "@/app/_shared/legislature/legislature-link";

/** La page d'un dossier législatif. Son adresse suffit : un dossier n'a qu'une législature. */
export const dossierHref = (dossierUid: string): string => `/dossiers/${encodeURIComponent(dossierUid)}`;

/** Ses amendements, dans la liste filtrée ; `groupe` : ceux d'un seul groupe. */
export function dossierAmendementsHref(dossierUid: string, legislature: number, filters: { instance?: string; groupe?: string } = {}): string {
    return withLegislature(`/amendements?${new URLSearchParams({ dossier: dossierUid, ...filters })}`, legislature);
}
