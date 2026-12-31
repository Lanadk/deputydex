import { TOUS } from "@/app/(ui)/components/debats/filtres-options";

export const RESULTAT_OPTIONS = [
    { value: TOUS, label: "Tous les résultats" },
    { value: "adopte", label: "Adopté" },
    { value: "rejete", label: "Rejeté" },
];

export const OBJET_OPTIONS = [
    { value: TOUS, label: "Tous les objets" },
    { value: "ensemble", label: "Ensemble du texte" },
    { value: "article", label: "Article" },
    { value: "amendement", label: "Amendement" },
    { value: "motion", label: "Motion" },
    { value: "autre", label: "Autre" },
];
