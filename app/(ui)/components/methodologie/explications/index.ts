import { GRAPHIQUES_PRESENCE } from "@/app/(ui)/components/methodologie/explications/presence";
import { GRAPHIQUES_VOTES } from "@/app/(ui)/components/methodologie/explications/votes";
import { GRAPHIQUES_GROUPES } from "@/app/(ui)/components/methodologie/explications/groupes";
import { GRAPHIQUES_REMUNERATION } from "@/app/(ui)/components/methodologie/explications/remuneration";
import { GRAPHIQUES_SCORE } from "@/app/(ui)/components/methodologie/explications/score";
import { GRAPHIQUES_QUESTIONS } from "@/app/(ui)/components/methodologie/explications/questions";
import { GRAPHIQUES_PAROLES } from "@/app/(ui)/components/methodologie/explications/paroles";
import { METHODOLOGIE_THEMES } from "@/app/(ui)/components/methodologie/methodologie.themes";

const rang = (theme: string) => METHODOLOGIE_THEMES.findIndex((t) => t.id === theme);

/** Tous les graphiques expliqués, thème par thème : l'ordre de la bibliothèque et de la navigation. */
export const GRAPHIQUES = [...GRAPHIQUES_PRESENCE, ...GRAPHIQUES_VOTES, ...GRAPHIQUES_GROUPES, ...GRAPHIQUES_REMUNERATION, ...GRAPHIQUES_SCORE, ...GRAPHIQUES_QUESTIONS, ...GRAPHIQUES_PAROLES].sort((a, b) => rang(a.theme) - rang(b.theme));

export const trouverGraphique = (id: string) => GRAPHIQUES.find((graphique) => graphique.id === id);
