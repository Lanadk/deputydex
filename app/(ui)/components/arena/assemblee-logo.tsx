import React from "react";

/** Fronton et entablement du logo de l'Assemblée, redessiné. */
export const TEMPLE_PATH = "M23 41 L50 28 L77 41 L75 42.5 L75 47 L25 47 L25 42.5 Z";

/** Ses neuf colonnes, réparties sous le fronton. */
export const COLUMNS_PATH = Array.from({ length: 9 }, (_, i) => 28 + i * 5.5)
    .map((x) => `M${x} 52 L${x} 70`)
    .join(" ");

/** Logo de l'Assemblée à la couleur du texte voisin, pour un bouton ou un lien vers son site. */
export function AssembleeLogo({ className }: Readonly<{ className?: string }>) {
    return (
        <svg viewBox="22 26 56 46" className={className} fill="currentColor" stroke="currentColor" aria-hidden="true">
            <path d={TEMPLE_PATH} stroke="none" />
            <path d={COLUMNS_PATH} fill="none" strokeWidth="3" />
        </svg>
    );
}
