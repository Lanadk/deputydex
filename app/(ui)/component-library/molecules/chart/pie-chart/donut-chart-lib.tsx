"use client";

import React from "react";
import { PieChart } from "@mui/x-charts/PieChart";
import { ChartContainerLib } from "@/app/(ui)/component-library/molecules/chart/wrapper/chart-container-lib";
import { ChartLegendLib, buildLegendItems } from "@/app/(ui)/component-library/molecules/chart/wrapper/chart-legend-lib";
import {polarChartSx, chartTooltipSlotProps} from "@/app/(ui)/component-library/molecules/chart/theme/chart.config";
import {defaultChartColors} from "@/app/(ui)/component-library/molecules/chart/theme/chart-default-theme";
import { useChartValueFormatter } from "@/app/(ui)/component-library/molecules/chart/theme/chart-number-format";
import { type ChartColorByLabel, withLabelColors } from "@/app/(ui)/component-library/molecules/chart/theme/chart-colors";

export type DonutChartDatum = {
    id: string | number;
    label: string;
    value: number;
    color?: string;
};

type DonutChartLibProps = {
    data: DonutChartDatum[];
    title?: string;
    subtitle?: string;
    height?: number;
    loading?: boolean;
    emptyLabel?: string;
    className?: string;
    showLegend?: boolean;
    innerRadius?: number;
    outerRadius?: number;
    /** Couleur propre au libellé de chaque part (sinon la palette). */
    colorByLabel?: ChartColorByLabel;
};

export const DonutChartLib: React.FC<DonutChartLibProps> = ({
                                                                data,
                                                                title,
                                                                subtitle,
                                                                height = 320,
                                                                loading = false,
                                                                emptyLabel,
                                                                className,
                                                                showLegend = true,
                                                                innerRadius = 60,
                                                                outerRadius = 100,
                                                                colorByLabel,
                                                            }) => {
    const formatValue = useChartValueFormatter();
    const empty = data.length === 0;
    const seriesWithColors = withLabelColors(data, colorByLabel, defaultChartColors);

    return (
        <ChartContainerLib
            title={title}
            subtitle={subtitle}
            loading={loading}
            empty={empty}
            emptyLabel={emptyLabel}
            className={className}
            height={height}
            legend={showLegend && <ChartLegendLib items={buildLegendItems(seriesWithColors, defaultChartColors)} />}
        >
            <PieChart
                height={height}
                colors={defaultChartColors}
                series={[
                    {
                        data: seriesWithColors,
                        valueFormatter: (part: { value: number }) => formatValue(part.value),
                        innerRadius,
                        outerRadius,
                        paddingAngle: 2,
                        cornerRadius: 4,
                    },
                ]}
                hideLegend
                slotProps={chartTooltipSlotProps}
                sx={polarChartSx}
            />
        </ChartContainerLib>
    );
};
