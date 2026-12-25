import type { QuestionsGroupeDTO } from "@/app/domains/questions/dto/questions.dto";

/** Une série par groupe politique, du plus grand au plus petit. */
export const serieParGroupe = (groupes: readonly QuestionsGroupeDTO[], valeur: (g: QuestionsGroupeDTO) => number) =>
    groupes.map((g) => ({ label: g.groupeCode, value: valeur(g) })).sort((a, b) => b.value - a.value);
