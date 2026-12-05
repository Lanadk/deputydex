import {PageSection, SectionActions} from "@/app/(ui)/component-library/template/sections/anchor-section/anchor.types";
import {
    BlockBientot,
    BlockFormulas,
    BlockRowSpan,
    ColSpan,
    ParagraphItem,
    SectionBlock,
} from "@/app/(ui)/component-library/template/sections/block-section/block-section-renderer";
import {
    ArenaBadgeCaseCardData,
    CardConfig,
    DeputeCardData,
    DeputeCardPairData,
    GroupCardData,
    GroupCardPairData,
    KpiBarCardData,
    KpiCardData,
    ScoreBreakdownCardData,
    ScoreCardData,
    SummaryListCardData,
} from "@/app/(ui)/component-library/template/sections/block-section/card-config.types";
import {
    ChartConfig,
    ChartMarker,
    MultiDatum,
    RadarData,
    ScatterOptions,
    ScatterSeries,
    SeriesConfig,
    SimpleDatum,
} from "@/app/(ui)/component-library/template/sections/block-section/chart-config.types";
import {
    ActivityCalendarConfig,
    ActivityCalendarDataWrapper,
    ActivityCalendarDetailItem,
} from "@/app/(ui)/component-library/template/sections/block-section/activity-calendar-config.types";
import {
    EntityChartConfig,
    EntityChartDataWrapper,
} from "@/app/(ui)/component-library/template/sections/block-section/entity-chart-config.types";
import {
    HemicycleConfig,
    HemicycleDataWrapper,
} from "@/app/(ui)/component-library/template/sections/block-section/hemicycle-config.types";
import {TableConfig} from "@/app/(ui)/component-library/template/sections/block-section/table-config.types";
import {
    ExpandableCardListConfig,
} from "@/app/(ui)/component-library/template/sections/block-section/expandable-card-list-config.types";
import {FormulaLibProps} from "@/app/(ui)/component-library/molecules/formula/formula-lib";
import type {StackedBarDatum} from "@/app/(ui)/component-library/molecules/chart/bar-chart/stacked-bar-chart-lib";

/** Échoue à la compilation si `T` n'a pas une clé pour chaque `K`. */
type WithKeys<T extends Record<K, unknown>, K extends PropertyKey> = T;

/** Donnée attendue par chaque type de carte (voir `BlockCardRenderer`). */
export type CardDataByType = WithKeys<{
    "kpi-card": { data: KpiCardData };
    "kpi-bar-card": { data: KpiBarCardData };
    "summary-list-card": { data: SummaryListCardData };
    "group-card": { data: GroupCardData };
    "group-card-pair": { data: GroupCardPairData };
    "depute-card": { data: DeputeCardData };
    "depute-card-pair": { data: DeputeCardPairData };
    "score-card": { data: ScoreCardData };
    "score-breakdown-card": { data: ScoreBreakdownCardData };
    "arena-badge-case": { data: ArenaBadgeCaseCardData };
}, CardConfig["displayType"]>;

type SimpleChartData = { data: SimpleDatum[]; markers?: ChartMarker[] };
type MultiChartData = { data: MultiDatum[]; series: SeriesConfig[]; markers?: ChartMarker[] };
type LineChartData = { data: SimpleDatum[]; groupLabel?: string; markers?: ChartMarker[] };

/** Donnée attendue par chaque type de graphique (voir `BlockChartRenderer`). */
export type ChartDataByType = WithKeys<{
    "bar": SimpleChartData;
    "pie": SimpleChartData;
    "donut": SimpleChartData;
    "bar-multi": MultiChartData;
    "line-multi": MultiChartData;
    "line-dashed-multi": MultiChartData;
    "stacked-bar": { data: StackedBarDatum[] };
    "line": LineChartData;
    "line-dashed": LineChartData;
    "scatter": { series: ScatterSeries[] } & ScatterOptions;
    "radar": RadarData;
}, ChartConfig["displayType"]>;

type Ids<TData> = keyof TData & string;

/** Types d'affichage de `TByType` dont la donnée attendue accepte `D`. */
type DisplayTypesFor<D, TByType> = { [T in keyof TByType]: [D] extends [TByType[T]] ? T : never }[keyof TByType];

/** Ids de `TData` dont la donnée a la forme `TShape`. */
type IdsOfShape<TData, TShape> = { [K in Ids<TData>]: [TData[K]] extends [TShape] ? K : never }[Ids<TData>];

type BlockCommon = BlockFormulas & BlockRowSpan & BlockBientot & { colSpan?: ColSpan };

type DataBlock<TData, TParams> =
    | { [K in Ids<TData>]: {
        type: "card";
        config: CardConfig & { id: K; displayType: DisplayTypesFor<TData[K], CardDataByType> };
    } }[Ids<TData>]
    | { [K in Ids<TData>]: {
        type: "chart";
        config: ChartConfig & { id: K; displayType: DisplayTypesFor<TData[K], ChartDataByType> };
    } }[Ids<TData>]
    | { type: "activity-calendar"; config: ActivityCalendarConfig & { id: IdsOfShape<TData, ActivityCalendarDataWrapper> } }
    | { type: "entity-chart"; config: EntityChartConfig & { id: IdsOfShape<TData, EntityChartDataWrapper> } }
    | { type: "hemicycle"; config: HemicycleConfig & { id: IdsOfShape<TData, HemicycleDataWrapper> } }
    | { [K in Ids<TData>]: TData[K] extends readonly (infer TRow)[]
        ? { type: "table" } & TableConfig<TRow> & { id: K }
        : never }[Ids<TData>]
    | { [K in Ids<TData>]: TData[K] extends readonly (infer TRow)[]
        ? { type: "expandable-card-list"; config: Omit<ExpandableCardListConfig<TRow>, "loadItems"> & {
            id: K;
            loadItems: (row: TRow, params: TParams) => ReturnType<ExpandableCardListConfig<TRow>["loadItems"]>;
        } }
        : never }[Ids<TData>]
    | { [K in Ids<TData>]: {
        type: "paragraph";
        dataId: K;
        /** Reçoit `undefined` tant que la donnée de la section n'est pas chargée. */
        render: (data: TData[K] | undefined) => ParagraphItem[];
    } }[Ids<TData>];

type StaticBlock =
    | { type: "paragraph"; items: ParagraphItem[] }
    | { type: "formulas"; formulas: FormulaLibProps[] };

/** Un bloc dont l'id désigne une clé de `TData` portant la donnée qu'attend son type d'affichage. */
export type TypedSectionBlock<TData, TParams = Record<string, unknown>> = BlockCommon & (DataBlock<TData, TParams> | StaticBlock);

export type SectionDefinition<TParams, TData> = Omit<PageSection, "blocks" | "gatewayFn" | "actions"> & {
    /**
     * Charge la donnée de la section : un objet dont chaque clé est l'id d'un bloc.
     * `params` sont ceux que la page passe à `SectionBlockLoader` (ex. `{code, legislature}`).
     */
    fetch?: (params: TParams) => Promise<TData>;
    blocks: TypedSectionBlock<NoInfer<TData>, NoInfer<TParams>>[];
    actions?: {
        onActivityClick?: (
            params: { date: string } & TParams
        ) => Promise<ActivityCalendarDetailItem[] | void> | ActivityCalendarDetailItem[] | void;
    };
};

/**
 * Déclare une section dont les blocs sont vérifiés contre la donnée de `fetch` :
 * un id de bloc sans donnée, ou une donnée qui n'a pas la forme attendue par le
 * type d'affichage du bloc, ne compile pas. Rend un `PageSection` ordinaire pour
 * le moteur (`SectionBlockLoader`, `BlockSectionRenderer`).
 */
export function defineSection<TParams = Record<string, unknown>, TData = Record<never, never>>(
    definition: SectionDefinition<TParams, TData>,
): PageSection {
    const {fetch, blocks, actions, ...section} = definition;
    // Seul endroit où blocs et donnée perdent leur type (lignes de tableau en `unknown`,
    // donnée en `Record<string, BlockDataWrapper>`) : chaque bloc a été vérifié contre
    // la donnée à la compilation. Les params sont ceux
    // de la page (`fetch`, `onActivityClick`, `loadItems`), que le moteur transmet sans les connaître.
    return {
        ...section,
        blocks: blocks as unknown as SectionBlock[],
        ...(fetch && {gatewayFn: fetch as unknown as NonNullable<PageSection["gatewayFn"]>}),
        ...(actions && {actions: actions as SectionActions}),
    };
}
