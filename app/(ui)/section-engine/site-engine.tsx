"use client";

import React from "react";
import type { BlockRenderers } from "@/app/(ui)/section-engine/core/block-renderer.types";
import { createSectionEngine } from "@/app/(ui)/section-engine/runtime/create-engine";
import { SITE_CARDS } from "@/app/(ui)/section-engine/site-cards";
import { useSiteEntityStat } from "@/app/(ui)/section-engine/site-entity-stat";
import { SITE_EXTENSIONS } from "@/app/(ui)/section-engine/site-extensions";
import { RenderStatChart } from "@/app/(ui)/components/statistics/render-stat-chart";
import { BlockActivityCalendarRenderer } from "@/app/(ui)/section-engine/blocks/activity-calendar/block-activity-calendar-renderer";
import type { ActivityCalendarDataWrapper } from "@/app/(ui)/section-engine/blocks/activity-calendar/activity-calendar-config.types";
import { BlockCardRenderer } from "@/app/(ui)/section-engine/blocks/card/block-card-renderer";
import type { CardDataWrapper } from "@/app/(ui)/section-engine/blocks/card/card-config.types";
import { BlockChartRenderer } from "@/app/(ui)/section-engine/blocks/chart/block-chart-renderer";
import type { ChartDataWrapper } from "@/app/(ui)/section-engine/blocks/chart/chart-config.types";
import { BlockEntityChartRenderer } from "@/app/(ui)/section-engine/blocks/entity-chart/block-entity-chart-renderer";
import type { EntityChartDataWrapper } from "@/app/(ui)/section-engine/blocks/entity-chart/entity-chart-config.types";
import { BlockExpandableCardListRenderer } from "@/app/(ui)/section-engine/blocks/expandable-card-list/block-expandable-card-list-renderer";
import { BlockHemicycleRenderer } from "@/app/(ui)/section-engine/blocks/hemicycle/block-hemicycle-renderer";
import type { HemicycleDataWrapper } from "@/app/(ui)/section-engine/blocks/hemicycle/hemicycle-config.types";
import { BlockParagraphRenderer } from "@/app/(ui)/section-engine/blocks/paragraph/block-paragraph-renderer";
import { BlockTableRenderer } from "@/app/(ui)/section-engine/blocks/table/block-table-renderer";

/**
 * Les blocs du site, seul endroit qui les nomme tous. `BlockRenderers` sans
 * paramètre : le site affiche tous les types, en oublier un ne compile pas.
 */
const SITE_BLOCKS: BlockRenderers = {
    chart: ({ block, dataMap, loading }) => (
        <BlockChartRenderer config={block.config} data={dataMap[block.config.id] as ChartDataWrapper ?? null} loading={loading} />
    ),
    paragraph: ({ block, dataMap }) => (
        <BlockParagraphRenderer items={"dataId" in block ? block.render(dataMap[block.dataId]) : block.items} />
    ),
    table: ({ block, dataMap, loading }) => (
        <BlockTableRenderer config={block} data={dataMap[block.id] as unknown[] ?? []} loading={loading} />
    ),
    card: ({ block, dataMap, loading }) => (
        <BlockCardRenderer
            config={block.config}
            data={dataMap[block.config.id] as CardDataWrapper ?? null}
            loading={loading}
            renderers={SITE_CARDS}
        />
    ),
    "activity-calendar": ({ block, dataMap, loading, params, actions }) => (
        <BlockActivityCalendarRenderer
            config={block.config}
            data={dataMap[block.config.id] as ActivityCalendarDataWrapper ?? null}
            loading={loading}
            params={params}
            actions={actions}
        />
    ),
    "entity-chart": ({ block, dataMap, params }) => (
        <BlockEntityChartRenderer
            config={block.config}
            data={dataMap[block.config.id] as EntityChartDataWrapper ?? null}
            legislature={params.legislature as number | undefined}
            useEntityStat={useSiteEntityStat}
            StatChart={RenderStatChart}
        />
    ),
    "expandable-card-list": ({ block, dataMap, loading, params }) => (
        <BlockExpandableCardListRenderer
            config={block.config}
            data={dataMap[block.config.id] as unknown[] ?? []}
            loading={loading}
            params={params}
        />
    ),
    hemicycle: ({ block, dataMap, loading }) => (
        <BlockHemicycleRenderer config={block.config} data={dataMap[block.config.id] as HemicycleDataWrapper ?? null} loading={loading} />
    ),
    // Rien à rendre au-dessus : l'accordéon des formules suffit (voir BlockFrame).
    formulas: () => null,
};

export const { SectionBlockLoader, BlockSectionRenderer } = createSectionEngine(SITE_BLOCKS, SITE_EXTENSIONS);
