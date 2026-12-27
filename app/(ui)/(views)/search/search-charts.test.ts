/** @jest-environment node */
import { CHART_OVERVIEW, CHART_RULES } from "@/app/domains/search/references/query-charts";
import { CHART_CATALOG } from "@/app/domains/search/references/chart-catalog";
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
        for (const { chart } of [...GROUP_RANKINGS, ...DEPUTY_RANKINGS]) {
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

describe("the chart catalog of the search", () => {
    const sources = [
        { scope: "deputy", theme: "", sections: DEPUTE_SECTIONS },
        { scope: "group", theme: "", sections: GROUPES_SECTIONS },
        ...themesDisponibles().map((t) => ({ scope: "assembly", theme: t.slug, sections: t.sections })),
    ];
    const onSite = sources.flatMap(({ scope, theme, sections }) =>
        sections.flatMap((section) =>
            section.blocks.flatMap((b) => {
                if (!["chart", "table", "entity-chart", "activity-calendar"].includes(b.type)) return [];
                const block = b as { id?: string; config?: { id?: string } };
                return [[scope, theme, section.id, block.config?.id ?? block.id].join(":")];
            }),
        ),
    );
    const listed = CHART_CATALOG.filter((entry) => entry[3]).map((entry) => entry.slice(0, 4).join(":"));

    it("lists every chart and table of the site", () => {
        expect(onSite.filter((key) => !listed.includes(key))).toEqual([]);
    });

    it("lists nothing the site no longer shows", () => {
        expect(listed.filter((key) => !onSite.includes(key))).toEqual([]);
    });
});
