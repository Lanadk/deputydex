"use client";

import React, { useId } from "react";
import { ButtonLib } from "@/app/(ui)/component-library/atoms/button/button-lib";
import { useLanaLabels, useLanaLocale } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import { formatNombre } from "@/app/(ui)/component-library/_core/utils/format";

export interface TargetTotalLibProps {
    /** Total actuel du réglage. */
    total: number;
    /** Total à atteindre pour pouvoir valider (défaut : 100). */
    target?: number;
    /** Mise en forme du total (défaut : « 100 % »). */
    formatTotal?: (n: number) => string;
    /** Mise en forme de l'écart au total visé (défaut : « 3 points »). */
    formatGap?: (n: number) => string;
    /** Pourquoi la validation est bloquée, affiché tant que le total n'est pas atteint. */
    hint: string;
    /** Réglage modifié : affiche Annuler et le bouton de validation. */
    dirty: boolean;
    applyLabel: string;
    onApply: () => void;
    onCancel: () => void;
    cancelLabel?: string;
    className?: string;
}


/**
 * TargetTotalLib
 * Total d'un réglage qui doit tomber juste (des poids qui font 100 %) :
 * dit l'écart (« 2 points de trop », « il manque 1 point ») et bloque la
 * validation tant qu'il n'est pas nul. Annuler et Valider n'apparaissent
 * qu'une fois le réglage modifié.
 */
export function TargetTotalLib({
    total,
    target = 100,
    formatTotal,
    formatGap,
    hint,
    dirty,
    applyLabel,
    onApply,
    onCancel,
    cancelLabel,
    className = "",
}: TargetTotalLibProps) {
    const id = useId();
    const labels = useLanaLabels();
    const locale = useLanaLocale();
    const l = labels.targetTotal;
    const nombre = (n: number) => formatNombre(n, { max: 1, locale });
    formatTotal ??= (n) => `${nombre(n)} %`;
    formatGap ??= (n) => l.points(nombre(n), n);
    cancelLabel ??= labels.common.cancel;
    const ecart = Math.round((total - target) * 10) / 10;

    return (
        <div className={`target-total ${ecart === 0 ? "" : "target-total--ecart"} ${className}`}>
            <p id={id} aria-live="polite">
                <span className="target-total__valeur">{l.total(formatTotal(total))}</span>
                {ecart > 0 && <span>{l.excess(formatGap(ecart))}</span>}
                {ecart < 0 && <span>{l.missing(formatGap(-ecart))}</span>}
                {ecart !== 0 && <span className="target-total__texte">{hint}</span>}
            </p>
            {dirty && (
                <div className="target-total__actions">
                    <ButtonLib text={cancelLabel} variant="secondary" size="small" onClick={onCancel} />
                    <ButtonLib text={applyLabel} variant="primary" size="small" disabled={ecart !== 0} ariaDescribedBy={id} onClick={onApply} />
                </div>
            )}
        </div>
    );
}
