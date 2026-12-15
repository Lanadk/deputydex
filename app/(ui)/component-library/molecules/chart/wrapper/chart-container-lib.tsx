"use client";

import React from "react";
import { SpanLib } from "@/app/(ui)/component-library/atoms/span/span-lib";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";

interface ChartContainerLibProps {
    title?: string;
    subtitle?: string;
    loading?: boolean;
    empty?: boolean;
    emptyLabel?: string;
    height?: number;
    children: React.ReactNode;
    /**
     * Légende rendue APRÈS `.chart-lib__body`, hors de sa hauteur fixe — voir
     * `ChartLegendLib`. `.chart-lib__body` reste dimensionné pour le dessin
     * (donut/pie/axes) uniquement ; une légende avec beaucoup d'items pousse
     * la hauteur de la carte plutôt que de déborder dessus.
     */
    legend?: React.ReactNode;
    /** Réglages du graphique (ex. choix des couleurs), sous le titre. */
    toolbar?: React.ReactNode;
    className?: string;
}

export const ChartContainerLib: React.FC<ChartContainerLibProps> = ({
                                                                        title,
                                                                        subtitle,
                                                                        loading = false,
                                                                        empty = false,
                                                                        emptyLabel,
                                                                        height = 320,
                                                                        children,
                                                                        legend,
                                                                        toolbar,
                                                                        className,
                                                                    }) => {
    const labels = useLanaLabels().common;
    return (
        <div className={cn("chart-lib", className)}>
            {(title || subtitle) && (
                <div className="chart-lib__header">
                    {title && <h3 className="chart-lib__title">{title}</h3>}
                    {subtitle && <SpanLib className="chart-lib__subtitle">{subtitle}</SpanLib>}
                </div>
            )}

            {toolbar && <div className="chart-lib__toolbar">{toolbar}</div>}

            <div className="chart-lib__body" style={{ height }}>
                {loading ? (
                    <SpanLib>{labels.loading}</SpanLib>
                ) : empty ? (
                    <SpanLib>{emptyLabel ?? labels.noData}</SpanLib>
                ) : (
                    children
                )}
            </div>

            {!loading && !empty && legend}
        </div>
    );
};