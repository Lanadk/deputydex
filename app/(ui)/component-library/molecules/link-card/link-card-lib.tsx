import React from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";

export interface LinkCardLibProps {
    href: string;
    title: string;
    /** Petite ligne sous le titre (une date, une catégorie). */
    subtitle?: React.ReactNode;
    /** Sous le titre et le sous-titre : une personne, des portraits, une image. */
    media?: React.ReactNode;
    description?: React.ReactNode;
    /** En pied, à gauche (un badge, un compteur). */
    footer?: React.ReactNode;
    /** En pied, à droite, suivi d'une flèche. */
    action?: string;
    /** Composant de lien de l'application (routage sans rechargement) ; `<a>` par défaut. */
    linkAs?: React.ElementType;
    /** Liseré de couleur sur le côté (une catégorie, un état). */
    color?: string;
    className?: string;
}

/** Une carte entièrement cliquable. */
export function LinkCardLib({
    href, title, subtitle, media, description, footer, action, linkAs: Lien = "a", color, className,
}: Readonly<LinkCardLibProps>) {
    return (
        <Lien
            href={href}
            className={cn("link-card-lib", color && "link-card-lib--accent", className)}
            style={color ? ({ "--link-card-color": color } as React.CSSProperties) : undefined}
        >
            <span className="link-card-lib__title">{title}</span>
            {subtitle && <span className="link-card-lib__subtitle">{subtitle}</span>}
            {media}
            {description && <span className="link-card-lib__description">{description}</span>}
            {(footer || action) && (
                <span className="link-card-lib__footer">
                    <span>{footer}</span>
                    {action && (
                        <span className="link-card-lib__action">
                            {action} <ArrowRight aria-hidden="true" size={14} />
                        </span>
                    )}
                </span>
            )}
        </Lien>
    );
}
