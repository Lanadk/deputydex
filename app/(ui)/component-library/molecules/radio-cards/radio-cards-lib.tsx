"use client";

import React, { useId } from "react";

export interface RadioCardOption {
    id: string;
    label: string;
    /** Ce que l'option implique, en une ou deux phrases. */
    description?: string;
    /** Petite étiquette à côté du nom (ex. « par défaut »). */
    badge?: string;
}

export interface RadioCardsLibProps {
    /** Titre du groupe (`legend`). */
    legend: string;
    options: RadioCardOption[];
    /** Id de l'option cochée ; null : aucune (réglage hors des options proposées). */
    value: string | null;
    /** Appelé quand une option est choisie, y compris en cliquant celle déjà cochée. */
    onSelect: (id: string) => void;
    className?: string;
}

/**
 * RadioCardsLib
 * Choix unique présenté en cartes (vrais boutons radio, clavier natif) :
 * grille sur grand écran, petites cartes sur deux colonnes sur téléphone.
 */
export function RadioCardsLib({ legend, options, value, onSelect, className = "" }: RadioCardsLibProps) {
    const nom = useId();
    return (
        <fieldset className={`radio-cards ${className}`}>
            <legend className="radio-cards__legende">{legend}</legend>
            <div className="radio-cards__liste">
                {options.map((o) => (
                    <label key={o.id} className="radio-cards__carte">
                        <input
                            type="radio"
                            name={nom}
                            className="radio-cards__radio"
                            checked={value === o.id}
                            onChange={() => onSelect(o.id)}
                            onClick={() => {
                                if (value === o.id) onSelect(o.id);
                            }}
                        />
                        <span className="radio-cards__nom">
                            {o.label}
                            {o.badge && <span className="radio-cards__badge">{o.badge}</span>}
                        </span>
                        {o.description && <span className="radio-cards__texte">{o.description}</span>}
                    </label>
                ))}
            </div>
        </fieldset>
    );
}
