"use client";

import Link from "next/link";
import { useLegislature } from "@/app/(ui)/providers/legislature-provider";
import { SectionBlockLoader } from "@/app/(ui)/section-engine/loader";
import type { PageSection } from "@/app/(ui)/section-engine";
import { DEPUTE_SECTIONS } from "@/app/(ui)/(views)/(db)/deputes/[uid]/config";
import { GROUPES_SECTIONS } from "@/app/(ui)/(views)/(db)/groupes/[code]/config";
import { findKeyFigureTheme } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes.registry";
import type { ChartRequestDTO } from "@/app/domains/search/dto/search-result.dto";

/** Un thème des chiffres clés peut être long : la suite est sur sa page. */
const THEME_SECTIONS = 2;

/** La section réduite à un bloc : même rendu, mêmes données. */
function only(section: PageSection, wanted: string | undefined): PageSection {
    const found = section.blocks.find((b) => {
        const block = b as { id?: string; config?: { id?: string } };
        return (block.config?.id ?? block.id) === wanted;
    });
    if (!wanted || !found) return section;
    const blocks = [{ ...found, colSpan: 1 as const, rowSpan: 1 as const }];
    return { ...section, cols: 1, mobileCols: 1, lazy: false, blocks };
}

/** Les sections à afficher, leurs paramètres et la page qui les contient. */
function resolve({ scope, id, name, sections, block }: ChartRequestDTO, legislature: number) {
    const pick = (all: PageSection[]) =>
        sections.flatMap((wanted) => all.find((section) => section.id === wanted) ?? []).map((s) => only(s, block));
    switch (scope) {
        case "deputy":
            return {
                sections: pick(DEPUTE_SECTIONS),
                params: { uid: id, legislature, scrutin: null },
                page: { href: `/deputes/${id}`, label: `Fiche de ${name}` },
            };
        case "group":
            return {
                sections: pick(GROUPES_SECTIONS),
                params: { code: id, legislature },
                page: { href: `/groupes/${id}`, label: `Fiche du groupe ${name}` },
            };
        case "assembly": {
            const theme = findKeyFigureTheme(id);
            return {
                sections:
                    sections.length > 0
                        ? pick(theme?.sections ?? [])
                        : (theme?.sections.slice(0, THEME_SECTIONS) ?? []),
                params: { legislature },
                page: { href: `/statistics/chiffres-cles/${id}`, label: theme?.title ?? name },
            };
        }
    }
}

type Props = {
    charts: ChartRequestDTO[];
    /** `null` : la législature choisie sur le site. */
    legislature: number | null;
};

/** Les graphiques des fiches, montrés tels quels au-dessus des résultats. */
export default function SearchCharts({ charts, legislature }: Props) {
    const current = useLegislature().legislature?.number ?? null;
    const number = legislature ?? current;
    if (number === null) return null;

    return charts.map((chart) => {
        const { sections, params, page } = resolve(chart, number);
        return (
            <section
                key={`${chart.scope}-${chart.id}-${chart.sections.join()}-${chart.block}`}
                className="search-charts"
                aria-label={chart.name}
            >
                <h2 className="search-charts__title">
                    {chart.name} · {number}e législature
                </h2>
                {sections.map((section) => (
                    <SectionBlockLoader key={`${section.id}-${number}`} section={section} params={params} />
                ))}
                <Link className="search-charts__link" href={page.href} prefetch={false}>
                    {page.label}
                </Link>
            </section>
        );
    });
}
