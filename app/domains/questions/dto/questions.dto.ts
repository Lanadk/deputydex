export interface QuestionsTotalDTO {
    questions: number;
    /** Questions au Gouvernement. */
    qg: number;
    /** Questions orales sans débat. */
    qosd: number;
    /** Questions écrites. */
    qe: number;
    /** Députés auteurs d'au moins une question. */
    auteurs: number;
}

export interface QuestionsThemeDTO {
    theme: string;
    questions: number;
    rang: number;
}

export interface QuestionsDeputeDTO {
    uid: string;
    prenom: string | null;
    nom: string | null;
    groupeCode: string | null;
    questions: number;
    /** Par mois de mandat actif : la mesure du classement. */
    questionsParMois: number;
}

export interface QuestionsDTO {
    legislature: number;
    /** null : aucune question connue pour la législature. */
    total: QuestionsTotalDTO | null;
    /** Les thèmes les plus interrogés, du premier au dernier. */
    themes: QuestionsThemeDTO[];
    /** Députés classés, de celui qui en pose le plus à celui qui en pose le moins. */
    deputes: QuestionsDeputeDTO[];
}
