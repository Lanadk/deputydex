"use client";

import React from "react";
import {assertNever} from "@/app/_shared/utils/assert-never";
import {DevPerfProfiler} from "@/app/(ui)/_shared/dev-perf/dev-perf-profiler";
import {BlockChartRenderer} from "@/app/(ui)/component-library/template/sections/block-section/_renderers/block-chart-renderer";
import {
    BlockParagraphRenderer
} from "@/app/(ui)/component-library/template/sections/block-section/_renderers/block-paragraph-renderer";
import {BlockTableRenderer} from "@/app/(ui)/component-library/template/sections/block-section/_renderers/block-table-renderer";
import {ChartConfig, ChartDataWrapper} from "@/app/(ui)/component-library/template/sections/block-section/chart-config.types";
import {TableConfig} from "@/app/(ui)/component-library/template/sections/block-section/table-config.types";
import {CardConfig, CardDataWrapper} from "@/app/(ui)/component-library/template/sections/block-section/card-config.types";
import {BlockCardRenderer} from "@/app/(ui)/component-library/template/sections/block-section/_renderers/block-card-renderer";
import {
    ActivityCalendarConfig, ActivityCalendarDataWrapper
} from "@/app/(ui)/component-library/template/sections/block-section/activity-calendar-config.types";
import {
    BlockActivityCalendarRenderer
} from "@/app/(ui)/component-library/template/sections/block-section/_renderers/block-activity-calendar-renderer";
import {
    EntityChartConfig, EntityChartDataWrapper
} from "@/app/(ui)/component-library/template/sections/block-section/entity-chart-config.types";
import {
    BlockEntityChartRenderer
} from "@/app/(ui)/component-library/template/sections/block-section/_renderers/block-entity-chart-renderer";
import {ExpandableCardListConfig} from "@/app/(ui)/component-library/template/sections/block-section/expandable-card-list-config.types";
import {
    BlockExpandableCardListRenderer
} from "@/app/(ui)/component-library/template/sections/block-section/_renderers/block-expandable-card-list-renderer";
import {
    SectionActions
} from "@/app/(ui)/component-library/template/sections/anchor-section/anchor.types";
import {
    HemicycleConfig, HemicycleDataWrapper
} from "@/app/(ui)/component-library/template/sections/block-section/hemicycle-config.types";
import {
    BlockHemicycleRenderer
} from "@/app/(ui)/component-library/template/sections/block-section/_renderers/block-hemicycle-renderer";

import {FormulaLib, FormulaLibProps} from "@/app/(ui)/component-library/molecules/formula/formula-lib";
import {AccordionLib} from "@/app/(ui)/component-library/molecules/accordion/accordion-lib";
import {CalloutVariant} from "@/app/(ui)/component-library/molecules/callout/callout-lib";
import {ComingSoonLib} from "@/app/(ui)/component-library/molecules/coming-soon/coming-soon-lib";

export type ColSpan = 1 | 2 | 3 | 4;
export type ParagraphItem =
    | { type: "text"; content: string }
    | { type: "highlight"; content: string }
    | { type: "list"; items: string[] }
    | { type: "kpi"; label: string; value: string; trend?: "up" | "down" | "neutral"; trendLabel?: string }
    /** Petit label en gras au-dessus des items suivants — regroupe visuellement un paragraphe qui couvre plusieurs sous-sujets (ex: "Taux de féminisation" puis "Mouvements de femmes") plutôt qu'une liste plate de phrases */
    | { type: "subheading"; content: string }
    /** Lien de citation externe (ex: source INSEE d'une donnée de référence) — discret, pas une phrase du récit */
    | { type: "source"; label: string; href: string }
    /** Formule de calcul exacte d'un indicateur + légende de ses symboles — voir FormulaLib */
    | ({ type: "formula" } & FormulaLibProps)
    /** Encadré Remarque / Info / Attention (CalloutLib) — un paragraphe par entrée de `paragraphs` */
    | { type: "callout"; variant: CalloutVariant; title?: string; paragraphs: string[] }
    /** Panneaux repliables (AccordionLib), chacun contenant d'autres items de paragraphe — ex: une formule par panneau */
    | { type: "accordion"; panels: { title: string; hint?: string; items: ParagraphItem[] }[]; multiple?: boolean; defaultOpen?: number[] }

//Blocks

/**
 * Un paragraphe est soit statique (`items` figés dans le registry, cas
 * `groupes/[code]`), soit dynamique (`dataId` + `render`) : `render` reçoit
 * la donnée fetchée sous `dataMap[dataId]` (posée par le `gatewayFn` de la
 * section) et produit les `ParagraphItem[]` à afficher — utile pour un récit
 * généré depuis de vraies données ("le groupe X a le taux le plus haut...",
 * voir `chiffres-cles/themes/feminisation-groupes.sections.ts`) plutôt qu'un
 * texte figé à l'avance.
 */
export type ParagraphSource =
    | { items: ParagraphItem[] }
    | { dataId: string; render: (data: BlockDataWrapper | undefined) => ParagraphItem[] };

/**
 * Commun à tous les blocs : formules de calcul affichées SOUS le bloc, dans
 * sa cellule de grille, chacune dans un panneau d'accordéon fermé
 * (« Calcul : <label> »).
 */
export type BlockFormulas = { formulas?: FormulaLibProps[] };

/**
 * Commun à tous les blocs : hauteur en rangées de grille, appliquée sur grand
 * écran seulement (4 colonnes) — ex. une carte à gauche d'un calendrier ET du
 * bloc placé dessous. Sur tablette / mobile, les blocs s'empilent.
 */
export type BlockRowSpan = { rowSpan?: 1 | 2 };

/**
 * Commun à tous les blocs : contenu à venir. Le bloc (et ses formules) est
 * flouté sous une mention (ComingSoonLib) : `true` = « Disponible bientôt »,
 * une chaîne = mention personnalisée.
 */
export type BlockBientot = { bientot?: boolean | string };

export type SectionBlock<TRow = unknown> = BlockFormulas & BlockRowSpan & BlockBientot & (
    | {
    type: "chart";
    /** Occupe 2 colonnes dans la grille (défaut: 1) */
    colSpan?: ColSpan;
    config: ChartConfig;
} | ({
    type: "paragraph";
    colSpan?: ColSpan;
} & ParagraphSource) | {
    type: "card"
    colSpan?: ColSpan;
    config: CardConfig;
} | {
    type: "activity-calendar";
    colSpan?: ColSpan;
    config: ActivityCalendarConfig;
    actions?: any;
} | {
    type: "table";
    colSpan?: ColSpan;
} & TableConfig<TRow> | {
    type: "entity-chart";
    colSpan?: ColSpan;
    config: EntityChartConfig;
} | {
    type: "expandable-card-list";
    colSpan?: ColSpan;
    config: ExpandableCardListConfig<TRow>;
} | {
    type: "hemicycle";
    colSpan?: ColSpan;
    config: HemicycleConfig;
} | {
    /**
     * Formules seules, sur `colSpan` colonnes — pour une RANGÉE de petits
     * blocs (ex: 4 KPI alignés) : un seul accordéon sous toute la rangée
     * plutôt qu'un accordéon étroit sous chaque KPI.
     */
    type: "formulas";
    colSpan?: ColSpan;
    formulas: FormulaLibProps[];
});

export type BlockDataWrapper =
    | ChartDataWrapper
    | CardDataWrapper
    | ActivityCalendarDataWrapper
    | EntityChartDataWrapper
    | HemicycleDataWrapper
    | unknown[]; // table rows

type BlockSectionRendererProps = {
    block: SectionBlock;
    dataMap: Record<string, BlockDataWrapper>;
    loading: boolean;
    params: Record<string, unknown>;
    actions?: SectionActions;
};

/**
 * BlockSectionRenderer
 * Dispatche vers le bon composant selon block.type.
 * Applique le colSpan sur le wrapper grid item.
 */
export const BlockSectionRenderer: React.FC<BlockSectionRendererProps> = ({
                                                                              block,
                                                                              dataMap,
                                                                              loading,
                                                                              params,
                                                                              actions
                                                                          }) => {
    const colSpanClass = [
        block.colSpan === 2 ? "sm:col-span-2" :
            block.colSpan === 3 ? "sm:col-span-2 xl:col-span-3" :
                block.colSpan === 4 ? "sm:col-span-2 xl:col-span-4" :
                    "",
        block.rowSpan === 2 ? "xl:row-span-2" : "",
    ].filter(Boolean).join(" ");

    const rendered = (() => {
        switch (block.type) {
            case "chart":
                return (
                    <BlockChartRenderer
                        config={block.config}
                        data={dataMap[block.config.id] as ChartDataWrapper ?? null}
                        loading={loading}
                    />
                );

            case "paragraph": {
                const items = "dataId" in block ? block.render(dataMap[block.dataId]) : block.items;
                return <BlockParagraphRenderer items={items}/>;
            }

            case "table":
                return (
                    <BlockTableRenderer
                        config={block}
                        data={dataMap[block.id] as unknown[] ?? []}
                        loading={loading}
                    />
                );

            case "card":
                return (
                    <BlockCardRenderer
                        config={block.config}
                        data={dataMap[block.config.id] as CardDataWrapper ?? null}
                        loading={loading}
                    />
                );

            case "activity-calendar":
                return (
                    <BlockActivityCalendarRenderer
                        config={block.config}
                        data={dataMap[block.config.id] as ActivityCalendarDataWrapper ?? null}
                        loading={loading}
                        params={params}
                        actions={actions}
                    />
                );

            case "entity-chart":
                return (
                    <BlockEntityChartRenderer
                        config={block.config}
                        data={dataMap[block.config.id] as EntityChartDataWrapper ?? null}
                        legislature={params.legislature as number | undefined}
                    />
                );

            case "expandable-card-list":
                return (
                    <BlockExpandableCardListRenderer
                        config={block.config}
                        data={dataMap[block.config.id] as unknown[] ?? []}
                        loading={loading}
                        params={params}
                    />
                );

            case "hemicycle":
                return (
                    <BlockHemicycleRenderer
                        config={block.config}
                        data={dataMap[block.config.id] as HemicycleDataWrapper ?? null}
                        loading={loading}
                    />
                );

            case "formulas":
                // Rien à rendre au-dessus : l'accordéon des formules suffit (voir plus bas).
                return null;

            default:
                return assertNever(block);
        }
    })();

    // Formules sous le bloc, DANS sa cellule de grille : en deux colonnes,
    // chacune reste sous son propre graphique. Fermés, les accordéons ont
    // tous la même hauteur (un en-tête), les deux colonnes restent alignées.
    const formulas = block.formulas ?? [];

    const contenu = (
        <>
            {/* Outil de perf (dev seulement) : temps de rendu React de chaque bloc. Sans l'outil, rendu direct. */}
            {rendered !== null && <DevPerfProfiler type={profiledBlockType(block)} id={profiledBlockId(block)}>{rendered}</DevPerfProfiler>}
            {formulas.length > 0 && (
                <AccordionLib
                    items={formulas.map(({ label, ...formula }, i) => ({
                        id: String(i),
                        title: label ? `Calcul : ${label}` : "Méthode de calcul",
                        content: <FormulaLib {...formula} framed={false} />,
                    }))}
                />
            )}
        </>
    );
    const empile = formulas.length > 0 ? "flex flex-col gap-2" : "";

    // Bloc à venir : le même contenu, flouté sous la mention, dans la même cellule de grille.
    if (block.bientot) {
        return (
            <div className={colSpanClass}>
                <ComingSoonLib label={typeof block.bientot === "string" ? block.bientot : undefined}>
                    <div className={empile}>{contenu}</div>
                </ComingSoonLib>
            </div>
        );
    }

    return <div className={[colSpanClass, empile].filter(Boolean).join(" ")}>{contenu}</div>;
};

/** Type de bloc pour l'outil de perf, précisé pour un graphique (« chart:bar »). */
function profiledBlockType(block: SectionBlock): string {
    return block.type === "chart" ? `chart:${block.config.displayType}` : block.type;
}

/** Identifiant du bloc dans la config de la page (un paragraphe statique n'en a pas). */
function profiledBlockId(block: SectionBlock): string {
    switch (block.type) {
        case "table":
            return block.id;
        case "paragraph":
            return "dataId" in block ? block.dataId : "texte";
        case "formulas":
            return "formules";
        default:
            return block.config.id;
    }
}