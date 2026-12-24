"use client";

import React from "react";
import {assertNever} from "@/app/_shared/utils/assert-never";
import type {BlockDataWrapper, SectionBlock} from "@/app/(ui)/section-engine/core/section-block.types";
import type {SectionActions} from "@/app/(ui)/section-engine/core/page-section.types";
import {BlockFrame} from "@/app/(ui)/section-engine/runtime/block-frame";
import {BlockChartRenderer} from "@/app/(ui)/section-engine/blocks/chart/block-chart-renderer";
import type {ChartDataWrapper} from "@/app/(ui)/section-engine/blocks/chart/chart-config.types";
import {BlockParagraphRenderer} from "@/app/(ui)/section-engine/blocks/paragraph/block-paragraph-renderer";
import {BlockTableRenderer} from "@/app/(ui)/section-engine/blocks/table/block-table-renderer";
import {BlockCardRenderer} from "@/app/(ui)/section-engine/blocks/card/block-card-renderer";
import type {CardDataWrapper} from "@/app/(ui)/section-engine/blocks/card/card-config.types";
import {
    BlockActivityCalendarRenderer
} from "@/app/(ui)/section-engine/blocks/activity-calendar/block-activity-calendar-renderer";
import type {
    ActivityCalendarDataWrapper
} from "@/app/(ui)/section-engine/blocks/activity-calendar/activity-calendar-config.types";
import {BlockEntityChartRenderer} from "@/app/(ui)/section-engine/blocks/entity-chart/block-entity-chart-renderer";
import type {EntityChartDataWrapper} from "@/app/(ui)/section-engine/blocks/entity-chart/entity-chart-config.types";
import {
    BlockExpandableCardListRenderer
} from "@/app/(ui)/section-engine/blocks/expandable-card-list/block-expandable-card-list-renderer";
import {BlockHemicycleRenderer} from "@/app/(ui)/section-engine/blocks/hemicycle/block-hemicycle-renderer";
import type {HemicycleDataWrapper} from "@/app/(ui)/section-engine/blocks/hemicycle/hemicycle-config.types";

type BlockSectionRendererProps = {
    block: SectionBlock;
    dataMap: Record<string, BlockDataWrapper>;
    loading: boolean;
    params: Record<string, unknown>;
    actions?: SectionActions;
    /** Colonnes de la grille de la section sous 640 px (`PageSection.mobileCols`). */
    mobileCols?: 1 | 2;
    anchorId?: string;
};

/**
 * BlockSectionRenderer
 * Dispatche vers le renderer du type de bloc (`blocks/<type>/`), dans sa
 * cellule de grille (`BlockFrame`).
 */
export const BlockSectionRenderer: React.FC<BlockSectionRendererProps> = (props) => (
    <BlockFrame block={props.block} mobileCols={props.mobileCols} anchorId={props.anchorId}>{renderBlock(props)}</BlockFrame>
);

function renderBlock({block, dataMap, loading, params, actions}: BlockSectionRendererProps): React.ReactNode | null {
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
            // Rien à rendre au-dessus : l'accordéon des formules suffit (voir BlockFrame).
            return null;

        default:
            return assertNever(block);
    }
}
