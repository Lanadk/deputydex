"use client";

import React from "react";
import type {
    BlockRenderer, BlockRendererProps, BlockRenderers, BlockType
} from "@/app/(ui)/section-engine/core/block-renderer.types";
import type {EngineExtensions} from "@/app/(ui)/section-engine/core/engine-extensions.types";
import {BlockFrame} from "@/app/(ui)/section-engine/runtime/block-frame";

export type BlockSectionRendererProps<TType extends BlockType> = BlockRendererProps<TType> & {
    /** Colonnes de la grille de la section sous 640 px (`PageSection.mobileCols`). */
    mobileCols?: 1 | 2;
    anchorId?: string;
};

/**
 * BlockSectionRenderer
 * Affiche un bloc avec le rendu déclaré pour son type, dans sa cellule de
 * grille (`BlockFrame`).
 */
export function BlockSectionRenderer<TType extends BlockType>(
    {renderers, extensions, mobileCols, anchorId, ...props}:
        BlockSectionRendererProps<TType> & { renderers: BlockRenderers<TType>; extensions?: EngineExtensions }
) {
    // `BlockRenderers` associe chaque type à son rendu, mais TypeScript ne relie pas
    // `block` à la fonction lue par `block.type` : le lien est rétabli ici, une seule fois.
    const render = renderers[props.block.type as TType] as BlockRenderer<TType>;
    return (
        <BlockFrame block={props.block} mobileCols={mobileCols} anchorId={anchorId} extensions={extensions}>{render(props)}</BlockFrame>
    );
}
