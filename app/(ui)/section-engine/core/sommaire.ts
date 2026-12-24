import type { PageSection } from "@/app/(ui)/section-engine/core/page-section.types";
import type { SectionBlock } from "@/app/(ui)/section-engine/core/section-block.types";

/** Titre d'un bloc qui fait un sous-thème ; les chiffres clés (cartes) et les textes n'en font pas. */
function blockTitle(block: SectionBlock): string | undefined {
    switch (block.type) {
        case "table":
            return block.title;
        case "chart":
        case "hemicycle":
        case "entity-chart":
        case "activity-calendar":
        case "expandable-card-list":
            return block.config.title;
        default:
            return undefined;
    }
}

/** Sous-entrées de sommaire d'une section : ses blocs titrés, à partir de deux. */
export function blockAnchors(section: PageSection): { index: number; id: string; label: string }[] {
    const anchors = section.blocks.flatMap((block, index) => {
        const label = blockTitle(block);
        return label ? [{ index, id: `${section.id}-bloc-${index}`, label }] : [];
    });
    return anchors.length > 1 ? anchors : [];
}

export function sommaireSections(sections: PageSection[]): PageSection[] {
    return sections.map((section) => ({
        ...section,
        children: blockAnchors(section).map(({ id, label }) => ({ id, label })),
    }));
}
