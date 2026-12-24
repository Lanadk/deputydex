import type { MethodologieQuestion, MethodologieTheme } from "@/app/(ui)/(views)/methodologie/methodologie.types";
import { PRESENCE_THEME } from "@/app/(ui)/(views)/methodologie/themes/presence.theme";
import { SCORE_THEME } from "@/app/(ui)/(views)/methodologie/themes/score.theme";
import { REMUNERATION_THEME } from "@/app/(ui)/(views)/methodologie/themes/remuneration.theme";

export const METHODOLOGIE_THEMES: [MethodologieTheme, ...MethodologieTheme[]] = [PRESENCE_THEME, SCORE_THEME, REMUNERATION_THEME];

export const METHODOLOGIE_QUESTIONS: MethodologieQuestion[] = [
    { question: "Pourquoi ce taux de présence est-il si bas ?", themeId: "presence", ficheId: "preuve-de-presence" },
    { question: "L'hémicycle vide compte-t-il comme une absence ?", themeId: "presence", ficheId: "seances-sans-vote" },
    { question: "Pourquoi trois chiffres de participation différents ?", themeId: "presence", ficheId: "trois-participations" },
    { question: "Un score de 80, ça veut dire quoi ?", themeId: "score", ficheId: "themes" },
    { question: "Les députés absents perdent-ils de l'argent ?", themeId: "remuneration", ficheId: "retenue" },
    { question: "D'où vient le salaire affiché ?", themeId: "remuneration", ficheId: "estimation" },
];
