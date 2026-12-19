import { AnchorSection } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor.types";
import { BlockDataWrapper, SectionBlock } from "@/app/(ui)/section-engine/core/section-block.types";
import { ActivityCalendarDetailItem } from "@/app/(ui)/section-engine/blocks/activity-calendar/activity-calendar-config.types";

export type SectionActions = {
    onActivityClick?: (
        params: { date: string } & Record<string, unknown>
    ) => Promise<ActivityCalendarDetailItem[] | void> | ActivityCalendarDetailItem[] | void;
};

export interface PageSection extends AnchorSection {
    description?: string;
    cols: 1 | 2 | 3 | 4;
    /**
     * Colonnes de la grille sous 640 px (défaut : 1). Avec 2, les blocs de `colSpan` 1
     * se placent deux par ligne (grille 2×2 de KPI) ; ceux de `colSpan` ≥ 2, ou sans
     * `colSpan`, prennent la largeur de la ligne.
     */
    mobileCols?: 1 | 2;
    blocks: SectionBlock[];
    gatewayFn?: (params: Record<string, unknown>) => Promise<Record<string, BlockDataWrapper>>;
    /**
     * Données demandées seulement quand la section approche de l'écran (onglet fermé :
     * à son ouverture). Jusque-là, ses blocs restent en chargement et gardent leur place.
     */
    lazy?: boolean;
    actions?: SectionActions;
}