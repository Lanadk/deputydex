import type { CalculSqlFile } from "@/app/domains/datasets/calcul-sql";
import type { EtapeCalcul, Ton, VueFigure } from "@/app/(ui)/components/methodologie/explication.types";

export const etape = (titre: string, texte: string, fichier: CalculSqlFile, passage: string, figure: VueFigure): EtapeCalcul => ({
    titre,
    texte,
    code: { fichier, passage },
    figure,
});

export const cases = (legende: string, ...groupes: [number, Ton, string][]): VueFigure => ({
    type: "cases",
    legende,
    groupes: groupes.map(([nombre, ton, nom]) => ({ nombre, ton, nom })),
});

export const barres = (legende: string, liste: [string, number, Ton, string?][], seuil?: { valeur: number; nom: string }): VueFigure => ({
    type: "barres",
    legende,
    seuil,
    barres: liste.map(([nom, valeur, ton, affiche]) => ({ nom, valeur, ton, affiche })),
});

export const VALIDE_8_DECEMBRE = "Validé le 8 décembre 2026 par des tests automatiques et des contrôles sur la base";
