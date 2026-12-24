"use client";

import React, { useMemo, useState } from "react";
import { useLanaLabels, useLanaLocale } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import { RadarChart } from "@mui/x-charts/RadarChart";
import { useDrawingArea, useRadiusAxes, useRotationAxis } from "@mui/x-charts/hooks";
import { ChartContainerLib } from "@/app/(ui)/component-library/molecules/chart/wrapper/chart-container-lib";
import { ChartLegendLib, buildLegendItems } from "@/app/(ui)/component-library/molecules/chart/wrapper/chart-legend-lib";
import { axisTextColor, gridColor, chartTooltipSlotProps} from "@/app/(ui)/component-library/molecules/chart/theme/chart.config";
import { defaultChartColors } from "@/app/(ui)/component-library/molecules/chart/theme/chart-default-theme";
import { type ChartColorByLabel, withLabelColors } from "@/app/(ui)/component-library/molecules/chart/theme/chart-colors";
import {
    initialRadarSelection,
    toggleRadarSelection,
} from "@/app/(ui)/component-library/molecules/chart/radar-chart/radar-chart-lib.helpers";

export type RadarSeriesLib = {
    id: string;
    /** Nom de la série (légende, info-bulle) ; donne sa couleur avec `colorByLabel`. */
    label: string;
    /** Une valeur par axe, dans l'ordre de `axes`. */
    data: number[];
    /** Couleur imposée (ex. `var(--lana-chart-3)`) ; sinon `colorByLabel`, puis la palette. */
    color?: string;
};

type RadarChartLibProps = {
    /** Les N axes du radar (N ≥ 3), dans l'ordre de la rotation. */
    axes: string[];
    series: RadarSeriesLib[];
    title?: string;
    subtitle?: string;
    height?: number;
    loading?: boolean;
    emptyLabel?: string;
    className?: string;
    /** Couleur propre à un libellé de série ou d'axe (sinon la palette). */
    colorByLabel?: ChartColorByLabel;
    /** Valeur au bord du radar (le centre vaut 0). Défaut : 100. */
    max?: number;
    /** Unité accolée aux valeurs dans l'info-bulle (ex. « % »). */
    valueSuffix?: string;
    /**
     * Rend les séries sélectionnables : une puce par série au-dessus du radar,
     * seules les séries cochées sont dessinées. Sans cette option, toutes les
     * séries sont dessinées, avec une légende simple.
     */
    selectable?: boolean;
    /** Ids des séries cochées au départ (défaut : la première). */
    defaultSelected?: string[];
    /** Nombre maximal de séries cochées en même temps (défaut : 3). */
    maxSelected?: number;
    /** Libellé au-dessus des puces de sélection. */
    selectLabel?: string;
    /**
     * Colore le libellé de chaque axe : couleur de la série de même libellé
     * (cas « un axe = une entité = une série »), sinon celle que
     * `colorByLabel` donne au libellé de l'axe.
     */
    coloredAxes?: boolean;
    /** Angle du premier axe en degrés, dans le sens horaire depuis le haut (défaut : 0). */
    startAngle?: number;
    /** Locale du formatage des valeurs. */
    locale?: string;
};

/**
 * Libellés d'axes colorés, dessinés à la place de ceux de MUI (qui n'ont
 * qu'une couleur pour tous) : mêmes positions que MUI (calcul de son
 * `useRadarMetricData`, non exporté), une pastille et le nom dans la couleur
 * de l'axe.
 */
function ColoredMetricLabels({ axes, colors }: { axes: string[]; colors: (string | undefined)[] }) {
    const rotationAxis = useRotationAxis();
    const { radiusAxis } = useRadiusAxes();
    const area = useDrawingArea();
    if (!rotationAxis) return null;

    const cx = area.left + area.width / 2;
    const cy = area.top + area.height / 2;
    const labelGap = 10;

    return (
        <g className="radar-chart-lib__axis-labels">
            {axes.map((axe, i) => {
                // Axe de rotation d'un radar : échelle par bandes sur les noms d'axes (typage MUI générique).
                const rad = (rotationAxis.scale as unknown as (v: string) => number)(axe);
                const r = (radiusAxis[axe]?.scale.range()[1] as number ?? 0) + labelGap;
                const x = cx + r * Math.sin(rad);
                const y = cy - r * Math.cos(rad);
                const sin = Math.sin(rad);
                const cos = Math.cos(rad);
                const anchor = sin > 0.1 ? "start" : sin < -0.1 ? "end" : "middle";
                // En haut : le texte au-dessus du point ; en bas : en dessous.
                const dy = cos > 0.1 ? -4 : cos < -0.1 ? 12 : 4;
                const color = colors[i] ?? axisTextColor;
                return (
                    <text
                        key={axe}
                        x={x}
                        y={y + dy}
                        textAnchor={anchor}
                        style={{ fill: color, fontSize: 12, fontWeight: 700 }}
                    >
                        <tspan style={{ fill: color }}>● </tspan>
                        {axe}
                    </text>
                );
            })}
        </g>
    );
}

const radarChartSx = {
    "& .MuiRadarGrid-radial, & .MuiRadarGrid-divider": { stroke: gridColor },
    "& text": { fill: axisTextColor },
    "& .MuiRadarAxisHighlight-line": { stroke: axisTextColor },
} as const;

/**
 * Graphique radar (« toile d'araignée ») : N axes partant du centre, une
 * valeur par axe et par série, de 0 (centre) à `max` (bord). Pensé pour
 * comparer un profil sur plusieurs dimensions, ou une entité à N autres
 * (ex. la proximité d'une équipe avec chacune des autres).
 */
export const RadarChartLib: React.FC<RadarChartLibProps> = ({
                                                                axes,
                                                                series,
                                                                title,
                                                                subtitle,
                                                                height = 420,
                                                                loading = false,
                                                                emptyLabel,
                                                                className,
                                                                colorByLabel,
                                                                max = 100,
                                                                valueSuffix,
                                                                selectable = false,
                                                                defaultSelected,
                                                                maxSelected = 3,
                                                                selectLabel,
                                                                coloredAxes = false,
                                                                startAngle,
                                                                locale,
                                                            }) => {
    const labels = useLanaLabels().chart;
    const contextLocale = useLanaLocale();
    locale ??= contextLocale;
    selectLabel ??= labels.radarSelect;
    const colored = useMemo(
        () => withLabelColors(series, colorByLabel, defaultChartColors),
        [series, colorByLabel],
    );

    const ids = useMemo(() => colored.map((s) => s.id), [colored]);
    const [selected, setSelected] = useState<string[]>(() => initialRadarSelection(ids, defaultSelected, maxSelected));
    // Données rechargées (autres séries) : on retombe sur une sélection valide.
    const effectiveSelected = selected.some((id) => ids.includes(id))
        ? selected.filter((id) => ids.includes(id))
        : initialRadarSelection(ids, defaultSelected, maxSelected);

    const axisColors = useMemo(() => {
        if (!coloredAxes) return null;
        const byLabel = new Map(colored.map((s) => [s.label, s.color]));
        return axes.map((axe) => byLabel.get(axe) ?? colorByLabel?.(axe));
    }, [coloredAxes, colored, axes, colorByLabel]);

    const displayed = selectable ? colored.filter((s) => effectiveSelected.includes(s.id)) : colored;
    const empty = axes.length < 3 || displayed.length === 0;

    const formatValue = (v: number | null) =>
        v == null ? "—" : `${v.toLocaleString(locale, { maximumFractionDigits: 1 })}${valueSuffix ? ` ${valueSuffix}` : ""}`;

    const legend = selectable ? (
        <div className="radar-chart-lib__selector" role="group" aria-label={selectLabel}>
            <span className="radar-chart-lib__selector-label">{selectLabel}</span>
            <div className="radar-chart-lib__chips">
                {colored.map((s) => {
                    const active = effectiveSelected.includes(s.id);
                    return (
                        <button
                            key={s.id}
                            type="button"
                            aria-pressed={active}
                            className={`radar-chart-lib__chip${active ? " radar-chart-lib__chip--active" : ""}`}
                            style={{ "--radar-chip-color": s.color } as React.CSSProperties}
                            onClick={() => setSelected(toggleRadarSelection(effectiveSelected, s.id, maxSelected))}
                        >
                            <span className="radar-chart-lib__chip-swatch" />
                            {s.label}
                        </button>
                    );
                })}
            </div>
        </div>
    ) : (
        <ChartLegendLib items={buildLegendItems(colored, defaultChartColors)} />
    );

    return (
        // Les puces de sélection servent aussi de légende : sous le radar, hors de sa hauteur fixe.
        <ChartContainerLib
            title={title}
            subtitle={subtitle}
            loading={loading}
            empty={empty}
            emptyLabel={emptyLabel}
            className={className}
            height={height}
            legend={legend}
        >
            <RadarChart
                height={height}
                radar={{
                    metrics: axes,
                    max,
                    startAngle,
                    // Libellés colorés : on vide ceux de MUI, ColoredMetricLabels les redessine.
                    ...(axisColors ? { labelFormatter: (name: string, { location }: { location: "tick" | "tooltip" }) => (location === "tick" ? "" : name) } : {}),
                }}
                series={displayed.map((s) => ({
                    id: s.id,
                    label: s.label,
                    data: s.data,
                    color: s.color,
                    fillArea: true,
                    valueFormatter: formatValue,
                }))}
                stripeColor={null}
                hideLegend
                slotProps={chartTooltipSlotProps}
                sx={radarChartSx}
            >
                {axisColors && <ColoredMetricLabels axes={axes} colors={axisColors} />}
            </RadarChart>
        </ChartContainerLib>
    );
};
