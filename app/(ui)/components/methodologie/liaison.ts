import { AUSSI_AFFICHES, METHODOLOGIES_A_VENIR } from "@/app/(ui)/components/methodologie/a-venir";
import type { GraphiqueId } from "@/app/(ui)/components/methodologie/explication.types";

/** La méthodologie d'un emplacement du site : écrite, ou seulement annoncée. */
export type Liaison = { id: GraphiqueId; ecrite: true } | { id: string; ecrite: false };

const LIAISONS = new Map<string, Liaison>([
    ...Object.entries(AUSSI_AFFICHES).flatMap(([id, cles]) => cles.map((cle): [string, Liaison] => [cle, { id: id as GraphiqueId, ecrite: true }])),
    ...METHODOLOGIES_A_VENIR.flatMap((m) => m.sources.map((cle): [string, Liaison] => [cle, { id: m.id, ecrite: false }])),
]);

export const liaisonDe = (cle: string) => LIAISONS.get(cle);

const PAGES: [chemin: string, prefixe: string][] = [["/deputes/", "depute"], ["/groupes/", "groupe"], ["/scrutins/", "scrutin"], ["/statistics", "stats"]];

const SUJETS: Record<string, string> = { deputes: "depute", groupes: "groupe", scrutins: "scrutin" };

/** Le député, le groupe ou le scrutin consulté, à transmettre à la page de méthode pour qu'elle montre son graphique. */
export function requeteDuSujet(chemin: string | null): string {
    const [, page, id] = /^\/(deputes|groupes|scrutins)\/([^/]+)/.exec(chemin ?? "") ?? [];
    return page && id ? `?${SUJETS[page]}=${id}` : "";
}

/**
 * La clé d'un bloc (voir `a-venir.ts`), d'après la page qui l'affiche : les mêmes
 * identifiants de bloc servent sur plusieurs pages. Hors de ces pages, aucune.
 */
export function cleDuBloc(chemin: string | null, blocId: string): string | null {
    const page = PAGES.find(([debut]) => chemin?.startsWith(debut));
    return page ? `${page[1]}:${blocId}` : null;
}
