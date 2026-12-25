import React from "react";

/**
 * Barre d'avancement d'un badge à obtenir (atome) : `ratio` de 0 à 1.
 * Décorative : le texte de la bulle donne la valeur.
 */
export function ArenaBadgeProgressBarLib({ ratio }: { ratio: number }) {
    return (
        <span className="arena-badge-progress-bar-lib" aria-hidden="true">
            <span
                className="arena-badge-progress-bar-lib__fill"
                style={{ width: `${Math.min(Math.round(ratio * 100), 100)}%` }}
            />
        </span>
    );
}
