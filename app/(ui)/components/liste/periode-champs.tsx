"use client";

import React, { useState } from "react";
import { InputLib } from "lana-ui";

/** Avant, c'est une année en cours de frappe : « 0002 », puis « 0020 », puis « 0202 ». */
const PREMIER_JOUR = "1958-01-01";

function JourChamp({ label, value, min, max, onChange }: Readonly<{ label: string; value: string; min?: string; max?: string; onChange: (value: string) => void }>) {
    const [draft, setDraft] = useState(value);
    const [previous, setPrevious] = useState(value);
    if (value !== previous) {
        setPrevious(value);
        setDraft(value);
    }
    return (
        <InputLib
            type="date"
            label={label}
            value={draft}
            min={min}
            max={max}
            onChange={(day) => {
                setDraft(day);
                if (!day || day >= PREMIER_JOUR) onChange(day);
            }}
        />
    );
}

/** Deux champs de date pour une période, bornes comprises. Occupe deux colonnes de la grille des filtres. */
export function PeriodeChamps({ label, du, au, onChange }: Readonly<{
    /** Début du premier libellé : « Déposé », « Voté », « Actif ». */
    label: string;
    /** AAAA-MM-JJ, vide sans borne. */
    du: string;
    au: string;
    onChange: (change: { du: string } | { au: string }) => void;
}>) {
    return (
        <div className="periode-champs">
            <JourChamp label={`${label} à partir du`} value={du} max={au || undefined} onChange={(day) => onChange({ du: day })} />
            <JourChamp label="Jusqu'au" value={au} min={du || undefined} onChange={(day) => onChange({ au: day })} />
        </div>
    );
}
