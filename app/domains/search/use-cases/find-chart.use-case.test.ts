/** @jest-environment node */
import type { LexiconEntity } from "@/app/domains/search/entities/lexicon.entity";
import { CHART_CATALOG } from "@/app/domains/search/references/chart-catalog";
import { interpretQueryUseCase } from "@/app/domains/search/use-cases/interpret-query.use-case";

const lexicon = {
    ministries: [],
    groups: [
        {
            id: "g",
            label: "Rassemblement National",
            currentCode: "RN",
            codes: ["RN"],
            aliases: [{ text: "RN", match: "any", unless: [] }],
        },
    ],
    deputies: [
        {
            id: "PA1",
            firstName: "Marine",
            lastName: "Le Pen",
            currentGroup: "RN",
            groupCodes: ["RN"],
            gender: "F",
            birthDate: null,
            jobs: [],
            departments: [],
        },
    ],
} as unknown as LexiconEntity;
const read = (query: string) => interpretQueryUseCase(query, lexicon, new Date("2026-12-27T12:00:00Z"));
const SUFFIX = { deputy: " de Marine Le Pen", group: " du groupe RN", assembly: "" };

describe("every chart is found by its title", () => {
    // « Députés du groupe RN » demande des noms : la liste répond, pas un graphique.
    const titled = CHART_CATALOG.filter((entry) => entry[4] !== "Députés du groupe");

    it.each(titled.map((entry) => [entry[0], entry[4], entry]))("%s : %s", (scope, title, entry) => {
        const { charts } = read(`${title}${SUFFIX[scope]}`);
        const shown = charts.flatMap((chart) => chart.sections.map((section) => `${chart.scope}:${section}`));

        expect(shown).toContain(`${scope}:${entry[2]}`);
    });
});
