"use client";

import { useCallback } from "react";
import { useLanaLocale } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import { formatNombre } from "@/app/(ui)/component-library/_core/utils/format";

/** Valeur d'un axe ou d'une infobulle ; une valeur absente ne s'affiche pas. */
export function formatChartValue(value: number | null | undefined, locale: string): string {
    return value == null ? "" : formatNombre(value, { max: 3, locale });
}

/** `valueFormatter` des graphiques, à la locale de la bibliothèque : sans lui, MUI gradue en anglais (« 8,000 »). */
export function useChartValueFormatter(locale?: string) {
    const contextLocale = useLanaLocale();
    const resolved = locale ?? contextLocale;
    return useCallback((value: number | null | undefined) => formatChartValue(value, resolved), [resolved]);
}
