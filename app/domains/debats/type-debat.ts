/** Types de débat de la donnée (`scope_id` « type:… »), d'après les intertitres du compte rendu. */
export const TYPES_DEBAT = {
    texte: "Textes de loi",
    budget: "Budget et Sécurité sociale",
    qag: "Questions au Gouvernement",
    qosd: "Questions orales sans débat",
    autre: "Autres débats",
} as const;

export type TypeDebat = keyof typeof TYPES_DEBAT;

export const isTypeDebat = (valeur: string): valeur is TypeDebat => Object.hasOwn(TYPES_DEBAT, valeur);
