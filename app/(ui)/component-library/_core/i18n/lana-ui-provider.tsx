"use client";

import React, { createContext, useContext, useMemo } from "react";
import { DEFAULT_LOCALE } from "@/app/(ui)/component-library/_core/utils/format";
import { LANA_LABELS_FR, type LanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-labels";

/** Surcharge partielle : chaque groupe de libellés remplace celui du jeu de base. */
export type LanaLabelsOverride = { [K in keyof LanaLabels]?: LanaLabels[K] extends string ? string : Partial<LanaLabels[K]> };

type LanaUIContextValue = { labels: LanaLabels; locale: string };

const LanaUIContext = createContext<LanaUIContextValue>({ labels: LANA_LABELS_FR, locale: DEFAULT_LOCALE });

export function mergeLabels(base: LanaLabels, override?: LanaLabelsOverride): LanaLabels {
    if (!override) return base;
    const merged: Record<string, unknown> = { ...base };
    for (const [key, value] of Object.entries(override)) {
        if (value === undefined) continue;
        const current = merged[key];
        merged[key] = typeof value === "object" && typeof current === "object" ? { ...current, ...value } : value;
    }
    return merged as unknown as LanaLabels;
}

export type LanaUIProviderProps = {
    /** Jeu de libellés de base (défaut : français). */
    base?: LanaLabels;
    /** Libellés à remplacer dans le jeu de base. */
    labels?: LanaLabelsOverride;
    /** Locale des nombres et des dates (défaut : fr-FR). */
    locale?: string;
    children: React.ReactNode;
};

/** Optionnel : sans provider, les composants sont en français, locale fr-FR. */
export function LanaUIProvider({ base = LANA_LABELS_FR, labels, locale = DEFAULT_LOCALE, children }: LanaUIProviderProps) {
    const value = useMemo(() => ({ labels: mergeLabels(base, labels), locale }), [base, labels, locale]);
    return <LanaUIContext.Provider value={value}>{children}</LanaUIContext.Provider>;
}

export const useLanaLabels = (): LanaLabels => useContext(LanaUIContext).labels;

export const useLanaLocale = (): string => useContext(LanaUIContext).locale;
