import { METHODOLOGIES_A_VENIR, type MethodologieAVenir } from "@/app/(ui)/components/methodologie/a-venir";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { GRAPHIQUES } from "@/app/(ui)/components/methodologie/explications";
import { METHODOLOGIE_THEMES } from "@/app/(ui)/components/methodologie/methodologie.themes";
import type { MethodologieTheme } from "@/app/(ui)/components/methodologie/methodologie.types";

/** Sans accents ni casse : « presence » trouve « Présence ». */
const normaliser = (texte: string) => texte.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export type Rayon = { theme: MethodologieTheme; graphiques: ExplicationGraphique[]; aVenir: MethodologieAVenir[] };

/** Les thèmes qui répondent à la recherche, avec leurs seuls graphiques concernés. */
export function rayons(recherche: string): Rayon[] {
    const mots = normaliser(recherche).split(/\s+/).filter(Boolean);
    const trouve = (...textes: string[]) => {
        const texte = normaliser(textes.join(" "));
        return mots.every((mot) => texte.includes(mot));
    };
    return METHODOLOGIE_THEMES
        .map((theme) => ({
            theme,
            graphiques: GRAPHIQUES.filter((g) => g.theme === theme.id && trouve(theme.title, g.titre, g.montre, ...g.regles.map((r) => r.title))),
            aVenir: METHODOLOGIES_A_VENIR.filter((m) => m.theme === theme.id && trouve(theme.title, m.titre, m.lieu)),
        }))
        .filter((r) => r.graphiques.length + r.aVenir.length > 0);
}
