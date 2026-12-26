// API publique du moteur de sections, côté déclaration (docs/4.CONFIG-DRIVEN_client_side.md) :
// configs, registries et types. Le rendu (SectionBlockLoader) est dans loader.ts,
// pour qu'une config n'entraîne pas tous les renderers de blocs avec elle.
// Hors de app/(ui)/section-engine, on importe depuis ces deux fichiers, pas
// depuis les sous-dossiers. Un module que le moteur importe lui-même (composant
// rendu par un bloc, adapter) n'en prend que des types, en `import type` : un
// import de valeur créerait un cycle.

export { defineSection } from "@/app/(ui)/section-engine/core/define-section";
export { makeRegistryHelper } from "@/app/(ui)/section-engine/core/registry.helper";
export { sommaireSections } from "@/app/(ui)/section-engine/core/sommaire";

export type { PageSection, SectionActions } from "@/app/(ui)/section-engine/core/page-section.types";
export type { RegistryEntry } from "@/app/(ui)/section-engine/core/registry.helper";
export type { BlockDataWrapper, ColSpan, SectionBlock } from "@/app/(ui)/section-engine/core/section-block.types";

export type { ActivityCalendarConfig } from "@/app/(ui)/section-engine/blocks/activity-calendar/activity-calendar-config.types";
export type {
    ArenaBadgeCaseCardItem,
    CardConfig,
    DeputeCardData,
    GroupCardData,
    ScoreBreakdownItem,
    ScoreCardBadge,
} from "@/app/(ui)/section-engine/blocks/card/card-config.types";
export type {
    ChartConfig,
    MultiDatum,
    RadarData,
    SeriesConfig,
    SimpleDatum,
} from "@/app/(ui)/section-engine/blocks/chart/chart-config.types";
export type { EntityChartConfig } from "@/app/(ui)/section-engine/blocks/entity-chart/entity-chart-config.types";
export type {
    ExpandableCardListConfig,
} from "@/app/(ui)/section-engine/blocks/expandable-card-list/expandable-card-list-config.types";
export type {
    HemicycleDataWrapper,
    HemicycleLegendItem,
    HemicycleSeatData,
    HemicycleTooltipTheme,
} from "@/app/(ui)/section-engine/blocks/hemicycle/hemicycle-config.types";
export type { ParagraphItem } from "@/app/(ui)/section-engine/blocks/paragraph/paragraph-config.types";
export type { TableConfig } from "@/app/(ui)/section-engine/blocks/table/table-config.types";
