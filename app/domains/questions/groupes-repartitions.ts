import type { QuestionsGroupeDTO } from "@lanadk/deputydex-contracts";

/** Une série par groupe politique, du plus grand au plus petit. */
export const serieParGroupe = (groupes: readonly QuestionsGroupeDTO[], valeur: (g: QuestionsGroupeDTO) => number) =>
    groupes.map((g) => ({ label: g.groupeCode, value: valeur(g) })).sort((a, b) => b.value - a.value);
