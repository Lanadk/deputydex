import type { ReactNode } from "react";
import type { PageSection, SectionActions } from "@/app/(ui)/section-engine/core/page-section.types";
import type { BlockDataWrapper, SectionBlock } from "@/app/(ui)/section-engine/core/section-block.types";

export type BlockType = SectionBlock["type"];

export type BlockOf<TType extends BlockType> = Extract<SectionBlock, { type: TType }>;

export type BlockRendererProps<TType extends BlockType = BlockType> = {
    block: BlockOf<TType>;
    dataMap: Record<string, BlockDataWrapper>;
    loading: boolean;
    params: Record<string, unknown>;
    actions?: SectionActions;
};

/** `null` : le bloc n'a pas de contenu propre, sa cellule n'affiche que ses formules. */
export type BlockRenderer<TType extends BlockType = BlockType> = (props: BlockRendererProps<TType>) => ReactNode | null;

/** Les types de blocs qu'une application affiche. Un type sans rendu ne compile pas. */
export type BlockRenderers<TType extends BlockType = BlockType> = { [K in TType]: BlockRenderer<K> };

/** Une section qui n'utilise que les types de blocs `TType`. */
export type SectionOf<TType extends BlockType> = Omit<PageSection, "blocks"> & { blocks: BlockOf<TType>[] };
