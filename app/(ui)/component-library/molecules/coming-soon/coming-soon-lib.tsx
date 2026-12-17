"use client";

import React from "react";
import { useLanaLabels } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";

type ComingSoonLibProps = {
    /** Mention affichée par-dessus le contenu flouté (défaut : « Disponible bientôt »). */
    label?: string;
    /** Intensité du flou, en px (défaut : 6). Ex. 2 = léger, on devine le contenu. */
    blur?: number;
    /** Aperçu du futur contenu : flouté, ni lisible ni cliquable. */
    children: React.ReactNode;
    className?: string;
};

/**
 * Contenu à venir : son aperçu est flouté sous une mention « Disponible
 * bientôt ». L'aperçu est sorti de l'arbre d'accessibilité et de la navigation
 * clavier (`inert`) : seule la mention est lue.
 */
export const ComingSoonLib: React.FC<ComingSoonLibProps> = ({ label, blur, children, className = "" }) => {
    const defaultLabel = useLanaLabels().comingSoon;
    return (
    <div
        className={`coming-soon ${className}`}
        style={blur != null ? ({ "--coming-soon-blur": `${blur}px` } as React.CSSProperties) : undefined}
    >
        <div className="coming-soon__apercu" aria-hidden="true" inert>
            {children}
        </div>
        <div className="coming-soon__voile">
            <span className="coming-soon__mention" role="status">{label ?? defaultLabel}</span>
        </div>
    </div>
    );
};
