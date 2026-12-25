"use client";

import React from "react";
import { useLanaLocale } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";

export type ProportionSegment = {
    id: string;
    label: string;
    value: number;
    /** Couleur du segment (ex. `var(--lana-chart-1)`). */
    color: string;
};

export type ProportionBarLibProps = {
    segments: ProportionSegment[];
    /** Phrase qui résume ce que la barre répartit (lue par les lecteurs d'écran). */
    ariaLabel: string;
    /** Écriture des valeurs (durée, montant…) ; par défaut, le nombre dans la langue de la bibliothèque. */
    formatValue?: (value: number) => string;
    className?: string;
};

/**
 * Répartition d'un total en une seule barre : chaque segment a la largeur de sa
 * part, et la légende donne libellé, valeur et pourcentage. Plus lisible qu'un
 * tableau pour quelques catégories (jusqu'à sept ou huit).
 */
export function ProportionBarLib({ segments, ariaLabel, formatValue, className }: ProportionBarLibProps) {
    const locale = useLanaLocale();
    const PERCENT = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 });
    const total = segments.reduce((sum, s) => sum + s.value, 0);
    const visible = segments.filter((s) => s.value > 0);
    const format = formatValue ?? ((value: number) => value.toLocaleString(locale));
    if (total === 0) return null;

    return (
        <figure className={cn("proportion-bar-lib", className)} aria-label={ariaLabel}>
            <div className="proportion-bar-lib__bar" aria-hidden="true">
                {visible.map((s) => (
                    <span
                        key={s.id}
                        className="proportion-bar-lib__segment"
                        style={{ flexGrow: s.value, backgroundColor: s.color }}
                        title={`${s.label} : ${format(s.value)} (${PERCENT.format(s.value / total)})`}
                    />
                ))}
            </div>
            <ul className="proportion-bar-lib__legend">
                {visible.map((s) => (
                    <li key={s.id} className="proportion-bar-lib__item">
                        <span className="proportion-bar-lib__figures">
                            <span className="proportion-bar-lib__dot" style={{ backgroundColor: s.color }} aria-hidden="true" />
                            <span className="proportion-bar-lib__value">{format(s.value)}</span>
                            <span className="proportion-bar-lib__percent">{PERCENT.format(s.value / total)}</span>
                        </span>
                        <span className="proportion-bar-lib__label">{s.label}</span>
                    </li>
                ))}
            </ul>
        </figure>
    );
}
