import type { PerimetreLegislature } from "@/app/_shared/statistics/perimetre-legislature";

/** De quoi afficher la section du site d'une statistique. */
export interface AssistantStatisticDTO {
    id: string;
    legislature?: PerimetreLegislature;
    subjectId?: string;
    subjectName?: string;
}

export interface AssistantSourceDTO {
    /** Le numéro entre crochets dans la réponse. */
    ref: number;
    /** D'où elle vient : « Amendement », « Scrutin », « Statistique »… */
    origin: string;
    title: string;
    /** Auteur, groupe, date, résultat ; vide si rien ne s'applique. */
    detail: string;
    /** Le passage lu par l'assistant le plus proche de sa phrase ; `null` sans texte. */
    excerpt: string | null;
    url: string | null;
    /** Absent : la source n'est pas une statistique. */
    statistic?: AssistantStatisticDTO;
}

/** Un chiffre clé, relu dans la statistique et non dans le texte du modèle. */
export interface AssistantFigureDTO {
    label: string;
    value: number | string;
    unit?: string;
    /** « 17e législature » ou « toutes législatures ». */
    period: string;
    /** Le titre de la statistique. */
    title: string;
    url: string;
}

export type AssistantCardDTO =
    | { kind: "deputes"; id: string; title: string; url: string; groupCode: string | null }
    | { kind: "groupes"; id: string; title: string; url: string }
    | {
        kind: "scrutins";
        id: string;
        title: string;
        url: string | null;
        date: string | null;
        /** « adopté » ou « rejeté ». */
        outcome: string | null;
        votes: { for: number; against: number; abstentions: number };
    };

export interface AssistantAnswerDTO {
    /** `incomplete` : l'assistant s'est arrêté sans pouvoir conclure. */
    status: "answered" | "refused" | "incomplete";
    text: string;
    /** La réponse avec les identifiants des documents, à renvoyer avec la question suivante ; vide sans réponse. */
    memory: string;
    /** Les seuls documents cités, dans l'ordre de la réponse. */
    sources: AssistantSourceDTO[];
    figures: AssistantFigureDTO[];
    cards: AssistantCardDTO[];
    /** Les nombres du texte absents des données lues, tels qu'écrits. */
    unverifiedNumbers: string[];
    /** `documents` : ceux que les recherches ont donnés, cités ou non. `costEuros` : estimation, `null` si le tarif est inconnu. */
    usage: { inputTokens: number; outputTokens: number; searches: number; documents: number; costEuros: number | null };
}
