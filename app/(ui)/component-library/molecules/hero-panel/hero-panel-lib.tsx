import React from "react";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";

export interface HeroPanelLibProps {
    /** Titre de la page (`h1`). */
    title: string;
    /** Sur-titre dans une pastille : la rubrique, la date… */
    eyebrow?: string;
    icon?: React.ElementType;
    /** Teinte du bandeau, ex. `var(--lana-chart-1)`. */
    color?: string;
    /** Informations qui appartiennent à l'en-tête. */
    children?: React.ReactNode;
    className?: string;
}

/**
 * En-tête de page détaché du contenu : bandeau teinté, bord à bord sur téléphone
 * (dans la marge de `BaseLayout`), en carte au-delà.
 */
export function HeroPanelLib({ title, eyebrow, icon: Icon, color, children, className }: Readonly<HeroPanelLibProps>) {
    return (
        <header
            className={cn("hero-panel-lib", className)}
            style={color ? ({ "--hero-color": color } as React.CSSProperties) : undefined}
        >
            {eyebrow && (
                <p className="hero-panel-lib__eyebrow">
                    {Icon && <Icon aria-hidden="true" size={15} />}
                    {eyebrow}
                </p>
            )}
            <h1 className="hero-panel-lib__title">{title}</h1>
            {children}
        </header>
    );
}
