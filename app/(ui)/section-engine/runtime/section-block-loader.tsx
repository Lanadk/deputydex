"use client";

import React, {useMemo} from "react";
import {AnchorSectionBlockLib, gridColsClass} from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-section-block-lib";
import {BlockSectionRenderer} from "@/app/(ui)/section-engine/runtime/block-section-renderer";
import {useFetchSectionData} from "@/app/(ui)/section-engine/runtime/use-section-data";
import {useNearViewport} from "@/app/(ui)/_shared/hook/use-near-viewport";
import {blockAnchors} from "@/app/(ui)/section-engine/core/sommaire";
import type {BlockRenderers, BlockType, SectionOf} from "@/app/(ui)/section-engine/core/block-renderer.types";
import type {EngineExtensions} from "@/app/(ui)/section-engine/core/engine-extensions.types";
import {ErrorStateLib} from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";

export interface SectionBlockLoaderProps<TType extends BlockType> {
    section: SectionOf<TType>;
    params: Record<string, unknown>;
    /**
     * Masque l'en-tête propre à la section (icône/titre/description) — pour
     * une page qui n'a qu'UNE section, ce header duplique déjà le
     * PageHeaderLib au-dessus (voir chiffres-cles/[theme]/theme-page-client.tsx).
     * `false` par défaut : `groupes/[code]` (plusieurs sections, chacune avec
     * son propre en-tête + son ancre de nav) n'est pas affecté.
     */
    hideHeader?: boolean;
}

export function SectionBlockLoader<TType extends BlockType>(
    { section, params, hideHeader = false, renderers, extensions }:
        SectionBlockLoaderProps<TType> & { renderers: BlockRenderers<TType>; extensions?: EngineExtensions }
) {
    const measureSection = extensions?.measureSection;
    const gatewayFn = useMemo(
        () => section.gatewayFn && measureSection ? measureSection(section.id, section.gatewayFn) : section.gatewayFn,
        [section, measureSection]
    );
    const anchors = blockAnchors(section);
    const { ref, near } = useNearViewport<HTMLDivElement>(Boolean(section.lazy));
    const { dataMap, loading, error, retry } = useFetchSectionData(gatewayFn, params, near);

    const blocks = error ? (
        <ErrorStateLib
            className="col-span-full"
            message={`Impossible de charger « ${section.label} » pour le moment.`}
            onRetry={retry}
        />
    ) : section.blocks.map((block, i) => (
        <BlockSectionRenderer
            key={i}
            renderers={renderers}
            extensions={extensions}
            anchorId={anchors.find((anchor) => anchor.index === i)?.id}
            block={block}
            dataMap={dataMap}
            loading={loading}
            params={params}
            actions={section.actions}
            mobileCols={section.mobileCols}
        />
    ));

    const content = hideHeader ? (
        <div id={section.id} className={`grid ${gridColsClass(section.cols, section.mobileCols)} gap-4`}>
            {blocks}
        </div>
    ) : (
        <AnchorSectionBlockLib
            id={section.id}
            title={section.label}
            description={section.description}
            icon={section.icon}
            cols={section.cols}
            mobileCols={section.mobileCols}
        >
            {blocks}
        </AnchorSectionBlockLib>
    );

    return section.lazy ? <div ref={ref}>{content}</div> : content;
}
