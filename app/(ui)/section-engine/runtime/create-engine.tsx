"use client";

import React from "react";
import type { BlockRenderers, BlockType } from "@/app/(ui)/section-engine/core/block-renderer.types";
import type { EngineExtensions } from "@/app/(ui)/section-engine/core/engine-extensions.types";
import { BlockSectionRenderer, type BlockSectionRendererProps } from "@/app/(ui)/section-engine/runtime/block-section-renderer";
import { SectionBlockLoader, type SectionBlockLoaderProps } from "@/app/(ui)/section-engine/runtime/section-block-loader";

/**
 * Un moteur de sections limité aux blocs déclarés. Le moteur n'importe aucun
 * bloc lui-même : une application n'embarque que ceux qu'elle déclare, et une
 * section qui en utilise un autre ne compile pas.
 *
 * `extensions` branche ce qui est propre à l'application : mesure, lien de méthodologie.
 *
 * À appeler une fois, au niveau du module : chaque appel crée de nouveaux composants.
 */
export function createSectionEngine<TType extends BlockType>(renderers: BlockRenderers<TType>, extensions?: EngineExtensions) {
    return {
        SectionBlockLoader: (props: SectionBlockLoaderProps<TType>) => <SectionBlockLoader {...props} renderers={renderers} extensions={extensions} />,
        BlockSectionRenderer: (props: BlockSectionRendererProps<TType>) => <BlockSectionRenderer {...props} renderers={renderers} extensions={extensions} />,
    };
}
