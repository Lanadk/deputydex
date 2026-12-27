/** @jest-environment node */
import { CHART_OVERVIEW, CHART_RULES } from "@/app/domains/search/references/query-charts";
import { DEPUTY_RANKINGS } from "@/app/domains/search/references/query-deputy-rankings";
import { GROUP_RANKINGS } from "@/app/domains/search/references/query-group-rankings";
import { DEPUTE_SECTIONS } from "@/app/(ui)/(views)/(db)/deputes/[uid]/config";
import { GROUPES_SECTIONS } from "@/app/(ui)/(views)/(db)/groupes/[code]/config";
import { themesDisponibles } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes.registry";

// Une section ajoutée à une fiche doit pouvoir être demandée à la recherche.
describe("every chart of the site can be asked for", () => {
    const rules = [...CHART_RULES, CHART_OVERVIEW];

    it.each([
        ["deputy", DEPUTE_SECTIONS],
        ["group", GROUPES_SECTIONS],
    ] as const)("covers the sections of a %s, and only existing ones", (scope, sections) => {
        const covered = new Set(rules.flatMap((rule) => rule[scope] ?? []));

        expect([...covered].sort()).toEqual(sections.map((section) => section.id).sort());
    });

    it("has every section that ranks groups or deputies, in its theme", () => {
        const compared = CHART_RULES.flatMap(({ groups, assembly, section }) => [
            { chart: groups },
            { chart: assembly && section ? { theme: assembly, section } : undefined },
        ]);
        for (const { chart } of [...GROUP_RANKINGS, ...DEPUTY_RANKINGS, ...compared]) {
            if (!chart) continue;
            const theme = themesDisponibles().find((candidate) => candidate.slug === chart.theme);

            expect(theme?.sections.map((section) => section.id)).toContain(chart.section);
        }
    });

    it("covers the themes of the key figures", () => {
        const covered = new Set(rules.flatMap((rule) => rule.assembly ?? []));

        expect([...covered].sort()).toEqual(
            themesDisponibles()
                .map((theme) => theme.slug)
                .sort(),
        );
    });
});
