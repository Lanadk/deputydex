import { AnchorSection } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor.types";
import { BlockDataWrapper, SectionBlock } from "@/app/(ui)/section-engine/runtime/block-section-renderer";
import { ActivityCalendarDetailItem } from "@/app/(ui)/section-engine/blocks/activity-calendar/activity-calendar-config.types";

export type SectionActions = {
    onActivityClick?: (
        params: { date: string } & Record<string, unknown>
    ) => Promise<ActivityCalendarDetailItem[] | void> | ActivityCalendarDetailItem[] | void;
};

export interface PageSection extends AnchorSection {
    description?: string;
    cols: 1 | 2 | 3 | 4;
    blocks: SectionBlock[];
    gatewayFn?: (params: Record<string, unknown>) => Promise<Record<string, BlockDataWrapper>>;
    /**
     * Données demandées seulement quand la section approche de l'écran (onglet fermé :
     * à son ouverture). Jusque-là, ses blocs restent en chargement et gardent leur place.
     */
    lazy?: boolean;
    actions?: SectionActions;
}