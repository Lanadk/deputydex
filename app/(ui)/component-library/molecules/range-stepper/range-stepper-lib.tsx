"use client";

import React, { useId } from "react";
import { Minus, Plus } from "lucide-react";
import { ButtonLib } from "@/app/(ui)/component-library/atoms/button/button-lib";

export interface RangeStepperLibProps {
    /** Nom du réglage, étiquette du curseur. */
    label: string;
    /** Ce que le réglage mesure, sous le nom. */
    description?: string;
    value: number;
    /** Appelé avec la nouvelle valeur, bornée entre `min` et `max`. */
    onChange: (value: number) => void;
    min?: number;
    max: number;
    /** Pas du curseur et des boutons − / + (défaut : 1). */
    step?: number;
    /** Valeur affichée à droite du nom (ex. « 20 % »). */
    valueLabel: string;
    /** Valeur affichée en retrait (ex. « non compté » pour 0). */
    muted?: boolean;
    /** Valeur lue par les lecteurs d'écran (défaut : `valueLabel`). */
    valueText?: string;
    /** Nom accessible du bouton − (défaut : « <label> : diminuer »). */
    decrementLabel?: string;
    /** Nom accessible du bouton + (défaut : « <label> : augmenter »). */
    incrementLabel?: string;
    className?: string;
}

/**
 * RangeStepperLib
 * Réglage d'une valeur au curseur, avec des boutons − / + pour viser un pas
 * précis (au doigt, un curseur seul tombe rarement sur la valeur voulue).
 * Une valeur décimale est ramenée sur le pas entier le plus proche dans le
 * sens du bouton.
 */
export function RangeStepperLib({
    label,
    description,
    value,
    onChange,
    min = 0,
    max,
    step = 1,
    valueLabel,
    muted = false,
    valueText,
    decrementLabel,
    incrementLabel,
    className = "",
}: RangeStepperLibProps) {
    const id = useId();
    const borne = (v: number) => Math.min(max, Math.max(min, v));
    const affichee = borne(value);
    const remplissage = max > min ? ((affichee - min) / (max - min)) * 100 : 0;

    return (
        <div className={`range-stepper ${className}`}>
            <div className="range-stepper__tete">
                <label htmlFor={id} className="range-stepper__nom">{label}</label>
                <span className={`range-stepper__valeur ${muted ? "range-stepper__valeur--retrait" : ""}`}>{valueLabel}</span>
            </div>
            {description && <p className="range-stepper__texte">{description}</p>}
            <div className="range-stepper__reglage">
                <ButtonLib
                    icon={Minus}
                    variant="secondary"
                    size="small"
                    className="range-stepper__pas"
                    ariaLabel={decrementLabel ?? `${label} : diminuer`}
                    disabled={value <= min}
                    onClick={() => onChange(borne(Math.ceil(value / step) * step - step))}
                />
                <input
                    id={id}
                    type="range"
                    className="range-stepper__curseur"
                    min={min}
                    max={max}
                    step={step}
                    value={affichee}
                    aria-valuetext={valueText ?? valueLabel}
                    onChange={(e) => onChange(borne(Number(e.target.value)))}
                    style={{ "--curseur-part": `${remplissage}%` } as React.CSSProperties}
                />
                <ButtonLib
                    icon={Plus}
                    variant="secondary"
                    size="small"
                    className="range-stepper__pas"
                    ariaLabel={incrementLabel ?? `${label} : augmenter`}
                    disabled={value >= max}
                    onClick={() => onChange(borne(Math.floor(value / step) * step + step))}
                />
            </div>
        </div>
    );
}
