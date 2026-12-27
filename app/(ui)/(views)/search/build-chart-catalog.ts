/*
 * Construit le catalogue des graphiques de la recherche à partir de ce que le
 * site déclare déjà : les sections (titres des blocs) et les méthodologies (noms
 * des chiffres clés, seconds titres). Rien n'y est écrit à la main.
 *
 * `npm run catalogue` l'écrit dans `domains/search/references/chart-catalog.ts`.
 * Les scrutins n'y sont pas : leurs graphiques demandent de choisir un scrutin.
 */
import type { PageSection } from "@/app/(ui)/section-engine";
import { AUSSI_AFFICHES, METHODOLOGIES_A_VENIR } from "@/app/(ui)/components/methodologie/a-venir";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import type { GraphiqueId } from "@/app/(ui)/components/methodologie/explication.types";
import { DEPUTE_SECTIONS } from "@/app/(ui)/(views)/(db)/deputes/[uid]/config";
import { GROUPES_SECTIONS } from "@/app/(ui)/(views)/(db)/groupes/[code]/config";
import { themesDisponibles } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes.registry";
import type { ChartEntry, ChartScope } from "@/app/domains/search/references/chart-catalog";

type Source = { scope: ChartScope; prefix: string; theme: string; themeTitle: string; sections: PageSection[] };
type Block = { type: string; id?: string; title?: string; config?: { id?: string; title?: string } };

/** Les blocs qu'on peut montrer seuls ; un chiffre clé mène à sa section entière. */
const SHOWN_ALONE = ["chart", "table", "entity-chart", "activity-calendar"];
const WITH_FIGURES = [...SHOWN_ALONE, "card"];

/** Les noms que les méthodologies donnent à chaque emplacement (`depute:kpi-…`). */
function methodologyTitles(): Map<string, string[]> {
    const titles = new Map<string, string[]>();
    const add = (key: string, title: string) => titles.set(key, [...(titles.get(key) ?? []), title]);
    for (const [id, keys] of Object.entries(AUSSI_AFFICHES)) {
        keys.forEach((key) => add(key, TITRES_GRAPHIQUES[id as GraphiqueId]));
    }
    for (const { titre, sources } of METHODOLOGIES_A_VENIR) sources.forEach((key) => add(key, titre));
    return titles;
}

export function buildChartCatalog(): ChartEntry[] {
    const sources: Source[] = [
        { scope: "deputy", prefix: "depute", theme: "", themeTitle: "", sections: DEPUTE_SECTIONS },
        { scope: "group", prefix: "groupe", theme: "", themeTitle: "", sections: GROUPES_SECTIONS },
        ...themesDisponibles().map(({ slug, title, sections }) => ({
            scope: "assembly" as const,
            prefix: "stats",
            theme: slug,
            themeTitle: title,
            sections,
        })),
    ];
    const named = methodologyTitles();
    const entries = new Map<string, ChartEntry>();

    for (const { scope, prefix, theme, themeTitle, sections } of sources) {
        for (const section of sections) {
            const context = themeTitle ? `${section.label} · ${themeTitle}` : section.label;
            const add = (block: string, title: string) => {
                const entry: ChartEntry = [scope, theme, section.id, block, title, context];
                entries.set(JSON.stringify(entry), entry);
            };
            add("", section.label);
            for (const block of section.blocks as Block[]) {
                if (!WITH_FIGURES.includes(block.type)) continue;
                const id = block.config?.id ?? block.id ?? "";
                const own = block.config?.title ?? block.title;
                const titles = [...(own ? [own] : []), ...(named.get(`${prefix}:${id}`) ?? [])];
                titles.forEach((title) => add(SHOWN_ALONE.includes(block.type) ? id : "", title));
            }
        }
    }
    return [...entries.values()];
}

/** Le fichier à écrire, une ligne par entrée. */
export function renderChartCatalog(entries: ChartEntry[]): string {
    const lines = entries.map((entry) => `    [${entry.map((value) => JSON.stringify(value)).join(", ")}],`);
    return `/*
 * FICHIER GÉNÉRÉ par \`npm run catalogue\` : ne pas modifier à la main.
 * Voir \`app/(ui)/(views)/search/build-chart-catalog.ts\`.
 *
 * Une ligne : portée, thème, section, bloc (vide : toute la section), titre, contexte.
 */
export type ChartScope = "deputy" | "group" | "assembly";

export type ChartEntry = [ChartScope, string, string, string, string, string];

export const CHART_CATALOG: ChartEntry[] = [
${lines.join("\n")}
];
`;
}
