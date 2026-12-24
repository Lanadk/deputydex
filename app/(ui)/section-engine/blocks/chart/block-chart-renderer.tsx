"use client";

import {
    ChartDataWrapper,
    ChartConfig,
    SimpleDatum,
    MultiDatum,
    SeriesConfig,
    ScatterSeries,
    ScatterOptions,
    ChartMarker,
    RadarData
} from "@/app/(ui)/section-engine/blocks/chart/chart-config.types";
import {useEffect} from "react";
import {chartColorByLabel, getSingleSeriesGroupColor} from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";
import {assertNever} from "@/app/_shared/utils/assert-never";
import {
    CHART_DEFAULT_HEIGHT,
    ChartLoadingFrame,
    LazyBarChartLib as BarChartLib,
    LazyDashedLineChartLib as DashedLineChartLib,
    LazyDonutChartLib as DonutChartLib,
    LazyLineChartLib as LineChartLib,
    LazyPieChartLib as PieChartLib,
    LazyRadarChartLib as RadarChartLib,
    LazyScatterChartLib as ScatterChartLib,
    LazyStackedBarChartLib as StackedBarChartLib,
    RADAR_DEFAULT_HEIGHT,
    SCATTER_DEFAULT_HEIGHT,
} from "@/app/(ui)/component-library/molecules/chart/lazy-charts";

type BlockChartRendererProps = {
    config: ChartConfig;
    data: ChartDataWrapper | null;
    loading: boolean;
};

const CHART_BY_DISPLAY_TYPE: Record<ChartConfig["displayType"], { preload: () => Promise<unknown> }> = {
    'bar': BarChartLib,
    'bar-multi': BarChartLib,
    'pie': PieChartLib,
    'donut': DonutChartLib,
    'stacked-bar': StackedBarChartLib,
    'line': LineChartLib,
    'line-multi': LineChartLib,
    'line-dashed': DashedLineChartLib,
    'line-dashed-multi': DashedLineChartLib,
    'scatter': ScatterChartLib,
    'radar': RadarChartLib,
};

const loadingHeight = (displayType: ChartConfig["displayType"]) =>
    displayType === 'radar' ? RADAR_DEFAULT_HEIGHT : displayType === 'scatter' ? SCATTER_DEFAULT_HEIGHT : CHART_DEFAULT_HEIGHT;

export function BlockChartRenderer({config, data, loading}: BlockChartRendererProps) {
    const base = {title: config.title, subtitle: config.subtitle, loading};

    // Le code du graphique se télécharge pendant que ses données arrivent, pas après.
    useEffect(() => {
        CHART_BY_DISPLAY_TYPE[config.displayType]?.preload().catch(() => {});
    }, [config.displayType]);

    if (!data && !loading) return null;
    if (!data) return <ChartLoadingFrame title={config.title} subtitle={config.subtitle} height={loadingHeight(config.displayType)}/>;

    switch (config.displayType) {
        case 'bar':
        case 'pie':
        case 'donut': {
            const d = data as { data: SimpleDatum[] };
            if (config.displayType === 'donut')
                return <DonutChartLib {...base} data={d.data.map(x => ({...x, id: x.label}))}
                                      colorByLabel={chartColorByLabel(config.variant)}/>;
            if (config.displayType === 'pie')
                return <PieChartLib {...base} data={d.data} colorByLabel={chartColorByLabel(config.variant)}/>;
            return <BarChartLib {...base} data={d.data} colorByLabel={chartColorByLabel(config.variant)}/>;
        }
        case 'bar-multi':
        case 'stacked-bar':
        case 'line-multi':
        case 'line-dashed-multi': {
            const d = data as { data: MultiDatum[]; series: SeriesConfig[]; markers?: ChartMarker[] };
            if (config.displayType === 'stacked-bar')
                return <StackedBarChartLib {...base} data={d.data} series={d.series}/>;
            if (config.displayType === 'line-multi')
                return <LineChartLib {...base} data={d.data} series={d.series} colorByLabel={chartColorByLabel(config.variant)} markers={d.markers}/>;
            if (config.displayType === 'line-dashed-multi')
                return <DashedLineChartLib {...base} data={d.data} series={d.series} colorByLabel={chartColorByLabel(config.variant)}/>;
            return <BarChartLib {...base} data={d.data} series={d.series} colorByLabel={chartColorByLabel(config.variant)}/>;
        }
        case 'line':
        case 'line-dashed': {
            const d = data as { data: SimpleDatum[]; groupLabel?: string; markers?: ChartMarker[] };
            if (config.displayType === 'line-dashed')
                return <DashedLineChartLib {...base} data={d.data} color={getSingleSeriesGroupColor(config.variant, d.groupLabel)}/>;
            return <LineChartLib {...base} data={d.data} color={getSingleSeriesGroupColor(config.variant, d.groupLabel)} markers={d.markers}/>;
        }
        case 'scatter': {
            const {series, ...options} = data as { series: ScatterSeries[] } & ScatterOptions;
            return <ScatterChartLib {...base} series={series} {...options}/>;
        }
        case 'radar': {
            const d = data as RadarData;
            return (
                <RadarChartLib
                    {...base}
                    axes={d.axes}
                    series={d.series}
                    max={d.max}
                    valueSuffix={d.valueSuffix}
                    selectable={d.defaultSelected !== undefined}
                    defaultSelected={d.defaultSelected}
                    maxSelected={d.maxSelected}
                    selectLabel={d.selectLabel}
                    height={d.height}
                    coloredAxes={d.coloredAxes}
                    startAngle={d.startAngle}
                    colorByLabel={chartColorByLabel(config.variant)}
                />
            );
        }
        default:
            return assertNever(config);
    }
}