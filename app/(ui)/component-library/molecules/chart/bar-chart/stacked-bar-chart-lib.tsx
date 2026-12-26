"use client";

import React from "react";
import { ChartContainerLib } from "@/app/(ui)/component-library/molecules/chart/wrapper/chart-container-lib";
import { BarChart } from "@mui/x-charts/BarChart";
import { ChartLegendLib, buildLegendItems } from "@/app/(ui)/component-library/molecules/chart/wrapper/chart-legend-lib";
import {
    axisTextColor,
    cartesianChartSx,
    chartTooltipSlotProps,
} from "@/app/(ui)/component-library/molecules/chart/theme/chart.config";
import {defaultChartColors} from "@/app/(ui)/component-library/molecules/chart/theme/chart-default-theme";
import { useChartValueFormatter } from "@/app/(ui)/component-library/molecules/chart/theme/chart-number-format";

/** Une barre : son libellé et une valeur par segment (clé = `dataKey` d'une série). */
export type StackedBarDatum = {
    label: string;
    [key: string]: string | number | null | undefined;
};

/** Un segment empilé : sa clé dans les lignes, son libellé, sa couleur (sinon la palette). */
export type StackedBarSeriesConfig = {
    dataKey: string;
    label: string;
    color?: string;
};

type StackedBarChartLibProps = {
    data: StackedBarDatum[];
    series: StackedBarSeriesConfig[];
    title?: string;
    subtitle?: string;
    loading?: boolean;
    height?: number;
    emptyLabel?: string;
    className?: string;
};

export const StackedBarChartLib: React.FC<StackedBarChartLibProps> = ({
                                                                          data,
                                                                          series,
                                                                          title,
                                                                          subtitle,
                                                                          loading = false,
                                                                          height = 320,
                                                                          emptyLabel,
                                                                          className,
                                                                      }) => {
    const formatValue = useChartValueFormatter();
    const empty = data.length === 0 || series.length === 0;

    return (
        <ChartContainerLib
            title={title}
            subtitle={subtitle}
            loading={loading}
            empty={empty}
            emptyLabel={emptyLabel}
            className={className}
            height={height}
            legend={<ChartLegendLib items={buildLegendItems(series, defaultChartColors)} />}
        >
            <BarChart
                hideLegend
                slotProps={chartTooltipSlotProps}
                dataset={data}
                colors={defaultChartColors}
                height={height}
                xAxis={[
                    {
                        scaleType: "band",
                        dataKey: "label",
                        // Voir BarChartLib : hauteur de ticks par défaut fixe
                        // (25px, ne s'adapte pas au texte) + conteneur à
                        // overflow: hidden = texte coupé sans marge de sécurité.
                        height: 36,
                        tickLabelStyle: {
                            fill: axisTextColor,
                            color: axisTextColor,
                            fontSize: 12,
                        },
                        labelStyle: {
                            fill: axisTextColor,
                            color: axisTextColor,
                        },
                    },
                ]}
                yAxis={[
                    {
                        valueFormatter: formatValue,
                        tickLabelStyle: {
                            fill: axisTextColor,
                            color: axisTextColor,
                            fontSize: 12,
                        },
                        labelStyle: {
                            fill: axisTextColor,
                            color: axisTextColor,
                        },
                    },
                ]}
                series={series.map((s) => ({
                    dataKey: s.dataKey,
                    label: s.label,
                    stack: "total",
                    valueFormatter: formatValue,
                    ...(s.color ? { color: s.color } : {}),
                }))}
                sx={cartesianChartSx}
            />
        </ChartContainerLib>
    );
};
