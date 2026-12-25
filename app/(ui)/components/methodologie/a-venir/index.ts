import type { MethodologieThemeId } from "@/app/(ui)/components/methodologie/methodologie.types";
import type { ListeDuTheme } from "@/app/(ui)/components/methodologie/a-venir/commun";
import { LISTE_PRESENCE } from "@/app/(ui)/components/methodologie/a-venir/themes/presence";
import { LISTE_VOTES } from "@/app/(ui)/components/methodologie/a-venir/themes/votes";
import { LISTE_GROUPES } from "@/app/(ui)/components/methodologie/a-venir/themes/groupes";
import { LISTE_TRAVAIL } from "@/app/(ui)/components/methodologie/a-venir/themes/travail";
import { LISTE_COMPOSITION } from "@/app/(ui)/components/methodologie/a-venir/themes/composition";
import { LISTE_REMUNERATION } from "@/app/(ui)/components/methodologie/a-venir/themes/remuneration";
import { LISTE_SCORE } from "@/app/(ui)/components/methodologie/a-venir/themes/score";

export { AUSSI_AFFICHES } from "@/app/(ui)/components/methodologie/a-venir/aussi-affiches";

/*
 * Une méthodologie par calcul, quel que soit le nombre d'endroits qui l'affichent.
 *
 * Chaque endroit est désigné par une clé : `depute:`, `groupe:`, `scrutin:` ou
 * `stats:` suivi de l'identifiant du bloc, ou l'identifiant d'une statistique du
 * catalogue (`acteurs.…`, `groupes.…`). `couverture.test.ts` vérifie que tout
 * bloc et toute statistique sont couverts, une seule fois.
 */

/** Un graphique ou un chiffre clé du site qui n'a pas encore sa méthodologie. */
export interface MethodologieAVenir {
    id: string;
    theme: MethodologieThemeId;
    /** Ce que le calcul concerne : un député, un groupe, toute l'Assemblée… */
    lieu: string;
    titre: string;
    /** Les endroits du site qui l'affichent ; vide pour un affichage hors sections. */
    sources: string[];
}

const LISTE: Record<MethodologieThemeId, ListeDuTheme> = {
    presence: LISTE_PRESENCE,
    votes: LISTE_VOTES,
    groupes: LISTE_GROUPES,
    travail: LISTE_TRAVAIL,
    composition: LISTE_COMPOSITION,
    remuneration: LISTE_REMUNERATION,
    score: LISTE_SCORE,
};

const identifiant = (texte: string) => texte.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const METHODOLOGIES_A_VENIR: MethodologieAVenir[] = (Object.entries(LISTE) as [MethodologieThemeId, ListeDuTheme][])
    .flatMap(([theme, lieux]) => Object.entries(lieux).flatMap(([lieu, lignes]) =>
        lignes.map(([titre, ...sources]) => ({ id: identifiant(`${lieu} ${titre}`), theme, lieu, titre, sources }))));

export const trouverAVenir = (id: string) => METHODOLOGIES_A_VENIR.find((m) => m.id === id);
