"use client";

import React from "react";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import { LineChart } from "@mui/x-charts/LineChart";
import { ChartContainerLib } from "@/app/(ui)/component-library/molecules/chart/wrapper/chart-container-lib";
import { ChartLegendLib, buildLegendItems } from "@/app/(ui)/component-library/molecules/chart/wrapper/chart-legend-lib";
import {
    axisTextColor,
    cartesianChartSx,
    chartTooltipSlotProps,
} from "@/app/(ui)/component-library/molecules/chart/theme/chart.config";
import {defaultChartColors} from "@/app/(ui)/component-library/molecules/chart/theme/chart-default-theme";
import { useChartValueFormatter } from "@/app/(ui)/component-library/molecules/chart/theme/chart-number-format";
import type {ChartColorByLabel} from "@/app/(ui)/component-library/molecules/chart/theme/chart-colors";

export type DashedLineDatum = {
    label: string;
    value: number;
};

export type DashedLineDatasetRow = {
    label: string;
    [key: string]: string | number | null | undefined;
};

export type DashedLineSeriesConfig = {
    dataKey: string;
    label: string;
    color?: string;
};

type DashedLineChartLibProps = {
    data: DashedLineDatum[] | DashedLineDatasetRow[];
    title?: string;
    subtitle?: string;
    loading?: boolean;
    height?: number;
    emptyLabel?: string;
    className?: string;
    /** Couleur de la courbe, avec une seule série (sinon la palette). */
    color?: string;
    /** Couleur propre au libellé de chaque série, avec plusieurs séries. */
    colorByLabel?: ChartColorByLabel;
    series?: DashedLineSeriesConfig[];
};

export const DashedLineChartLib: React.FC<DashedLineChartLibProps> = ({
                                                                          data,
                                                                          title,
                                                                          subtitle,
                                                                          loading = false,
                                                                          height = 320,
                                                                          emptyLabel,
                                                                          className,
                                                                          color,
                                                                          colorByLabel,
                                                                          series,
                                                                      }) => {
    const labels = useLanaLabels().common;
    const formatValue = useChartValueFormatter();
    const empty = data.length === 0;
    const isMultiSeries = Array.isArray(series) && series.length > 0;

    const resolvedSeries = isMultiSeries
        ? series.map((item) => {
            const seriesColor = item.color ?? colorByLabel?.(item.label);
            return {
                dataKey: item.dataKey,
                label: item.label,
                ...(seriesColor ? { color: seriesColor } : {}),
                valueFormatter: formatValue,
            };
        })
        : [
            {
                data: (data as DashedLineDatum[]).map((d) => d.value),
                label: title ?? labels.value,
                valueFormatter: formatValue,
                ...(color ? { color } : {}),
            },
        ];

    return (
        <ChartContainerLib
            title={title}
            subtitle={subtitle}
            loading={loading}
            empty={empty}
            emptyLabel={emptyLabel}
            className={className}
            height={height}
            legend={<ChartLegendLib items={buildLegendItems(resolvedSeries.map((s): { label: string; color?: string } => ({ label: s.label, ...(s.color ? { color: s.color } : {}) })), defaultChartColors)} />}
        >
            <LineChart
                hideLegend
                slotProps={chartTooltipSlotProps}
                height={height}
                dataset={isMultiSeries ? (data as DashedLineDatasetRow[]) : undefined}
                colors={defaultChartColors}
                xAxis={[
                    {
                        scaleType: "point",
                        // Voir LineChartLib : en multi-séries, `dataKey` (pas
                        // `data`) pour rester relié au `dataset` fourni.
                        ...(isMultiSeries ? { dataKey: "label" } : { data: data.map((d) => d.label) }),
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
                series={resolvedSeries}
                sx={{
                    ...cartesianChartSx,
                    "& .MuiLineElement-root": {
                        strokeDasharray: "6 4",
                    },
                }}
            />
        </ChartContainerLib>
    );
};
