import { TOUS } from "@/app/(ui)/components/debats/filtres-options";
import type { DossierStatutDTO, DossierTypeDTO } from "@/app/contracts/api.types";

const STATUT_LABELS: Record<DossierStatutDTO, string> = {
    depose: "Déposé, pas encore examiné",
    examen: "En cours d'examen",
    adopte: "Adopté",
    promulgue: "Loi promulguée",
    rejete: "Rejeté",
    retire: "Retiré",
    caduc: "Caduc (législature finie)",
    travaux: "Sans texte à voter",
};
const TYPE_LABELS: Record<DossierTypeDTO, string> = {
    proposition_loi: "Proposition de loi (parlementaires)",
    projet_loi: "Projet de loi (Gouvernement)",
    budget: "Budget et Sécurité sociale",
    constitution: "Loi constitutionnelle ou organique",
    traite: "Traité international",
    resolution: "Résolution",
    travaux: "Rapport, mission ou enquête",
    autre: "Autre",
};

const toOptions = (all: string, labels: Record<string, string>) =>
    [{ value: TOUS, label: all }, ...Object.entries(labels).map(([value, label]) => ({ value, label }))];

export const STATUT_OPTIONS = toOptions("Tous les états", STATUT_LABELS);
export const TYPE_OPTIONS = toOptions("Tous les types", TYPE_LABELS);
export const DOSSIER_TON_COLORS = { succes: "var(--ui-success)", echec: "var(--ui-danger)", neutre: "var(--accent)" } as const;
