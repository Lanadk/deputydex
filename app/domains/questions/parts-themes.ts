import { QuestionsThemeDTO } from "@/app/domains/questions/dto/questions.dto";

/** Autant de thèmes détaillés que la palette des graphiques a de couleurs, moins celle des autres. */
export const NB_THEMES_DETAILLES = 7;

const part = (questions: number, total: number) =>
    `${(questions / total).toLocaleString("fr-FR", { style: "percent", maximumFractionDigits: 1 })}`;

/** Part de chaque thème principal, les suivants réunis. `themes` est déjà trié par rang. */
export function partsThemes(themes: readonly QuestionsThemeDTO[]): { label: string; value: number }[] {
    const total = themes.reduce((somme, t) => somme + t.questions, 0);
    if (!total) return [];

    const items = themes.slice(0, NB_THEMES_DETAILLES).map((t) => ({ label: t.theme, value: t.questions }));
    const autres = themes.slice(NB_THEMES_DETAILLES);
    if (autres.length) {
        items.push({ label: `Autres thèmes (${autres.length})`, value: autres.reduce((somme, t) => somme + t.questions, 0) });
    }
    return items.map(({ label, value }) => ({ label: `${label} : ${part(value, total)}`, value }));
}
