import { GRAPHIQUES_AUTRES_FORMES } from "@/app/(ui)/components/methodologie/explications/autres-formes";
import { GRAPHIQUES_PRESENCE_DEPUTE } from "@/app/(ui)/components/methodologie/explications/presence-depute";
import { GRAPHIQUES_SCORE_REMUNERATION } from "@/app/(ui)/components/methodologie/explications/score-remuneration";
import { METHODOLOGIE_THEMES } from "@/app/(ui)/components/methodologie/methodologie.themes";

const rang = (theme: string) => METHODOLOGIE_THEMES.findIndex((t) => t.id === theme);

/** Tous les graphiques expliqués, thème par thème : l'ordre de la bibliothèque et de la navigation. */
export const GRAPHIQUES = [...GRAPHIQUES_PRESENCE_DEPUTE, ...GRAPHIQUES_AUTRES_FORMES, ...GRAPHIQUES_SCORE_REMUNERATION].sort((a, b) => rang(a.theme) - rang(b.theme));

export const trouverGraphique = (id: string) => GRAPHIQUES.find((graphique) => graphique.id === id);
