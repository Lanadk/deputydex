"use client";

import React from "react";
import { ButtonLib } from "@/app/(ui)/component-library/atoms/button/button-lib";
import { SpanLib } from "@/app/(ui)/component-library/atoms/span/span-lib";
import { LANA_LABELS_FR } from "@/app/(ui)/component-library/_core/i18n/lana-labels";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";

export const DEFAULT_ERROR_MESSAGE = LANA_LABELS_FR.errorState.message;

export type ErrorStateLibProps = {
    /** Ce qui n'a pas pu être chargé (par défaut : message générique). */
    message?: string;
    /** Relance le chargement ; sans elle, pas de bouton. */
    onRetry?: () => void;
    /** Libellé du bouton (par défaut « Réessayer »). */
    retryLabel?: string;
    className?: string;
};

/**
 * Erreur de chargement en ligne (section, liste, en-tête) : message et bouton
 * « Réessayer ». À distinguer du chargement (SpinnerLib) et de l'état vide
 * (« Aucun résultat ») ; pour une page entière, voir PageStateLib.
 */
export function ErrorStateLib({
    message,
    onRetry,
    retryLabel,
    className = "",
}: ErrorStateLibProps) {
    const labels = useLanaLabels().errorState;
    message ??= labels.message;
    retryLabel ??= labels.retry;
    return (
        <div
            role="alert"
            className={`flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-main bg-surface-2 p-8 text-center ${className}`}
        >
            <SpanLib className="text-subtitle-accent">{message}</SpanLib>
            {onRetry && <ButtonLib text={retryLabel} size="small" variant="tertiary" onClick={onRetry} />}
        </div>
    );
}
