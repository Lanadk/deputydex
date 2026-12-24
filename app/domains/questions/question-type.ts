export const TYPES_QUESTION = ["QE", "QG", "QOSD"] as const;
export type TypeQuestion = (typeof TYPES_QUESTION)[number];

export const TYPE_QUESTION_LABELS: Record<TypeQuestion, string> = {
    QE: "Question écrite",
    QG: "Question au Gouvernement",
    QOSD: "Question orale sans débat",
};
