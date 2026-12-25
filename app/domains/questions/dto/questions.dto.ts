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

/** Questions posées par les députés d'un groupe, et réponses du Gouvernement. */
export interface QuestionsGroupeDTO {
    groupeCode: string;
    auteurs: number;
    questions: number;
    qg: number;
    qosd: number;
    qe: number;
    /** Questions avec une réponse publiée. */
    reponses: number;
    reponsesEcrites: number;
    /** Part des questions écrites répondues, en % ; null sans question écrite. */
    tauxReponseEcrites: number | null;
    motsQuestionsEcrites: number;
    motsReponsesEcrites: number;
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
    /** Questions avec une réponse publiée. */
    reponses: number;
    /** Par mois de mandat actif : la mesure du classement. */
    questionsParMois: number;
}

export interface QuestionsDTO {
    legislature: number;
    /** null : aucune question connue pour la législature. */
    total: QuestionsTotalDTO | null;
    /** Tous les thèmes, du plus interrogé au moins interrogé. */
    themes: QuestionsThemeDTO[];
    /** Du groupe qui pose le plus de questions à celui qui en pose le moins. */
    groupes: QuestionsGroupeDTO[];
    /** Députés classés, de celui qui en pose le plus à celui qui en pose le moins. */
    deputes: QuestionsDeputeDTO[];
}

export interface DeputeQuestionsDTO {
    questions: number;
    qg: number;
    qosd: number;
    qe: number;
    /** Tous les thèmes du député, du plus interrogé au moins interrogé. */
    themes: QuestionsThemeDTO[];
    /** Par mois de mandat actif ; null : mandat trop court ou présidence de l'Assemblée. */
    questionsParMois: number | null;
}
