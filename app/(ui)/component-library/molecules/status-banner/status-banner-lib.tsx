import React from "react";
import { ButtonLib } from "@/app/(ui)/component-library/atoms/button/button-lib";
import { IconLibType } from "@/app/(ui)/component-library/types/icons.types";

export interface StatusBannerAction {
    text: string;
    icon?: IconLibType;
    onClick: () => void;
}

export interface StatusBannerLibProps {
    /** Ce qui s'applique, en une ligne (ex. « Barème par défaut »). */
    label: string;
    /** Ce que ça implique pour l'utilisateur. */
    text: string;
    /** Bord et étiquette à l'accent : un choix de l'utilisateur, plutôt que la valeur par défaut. */
    highlighted?: boolean;
    /** Bouton à droite (ex. revenir à la valeur par défaut). */
    action?: StatusBannerAction;
    className?: string;
}

/**
 * StatusBannerLib
 * Bandeau qui dit quel réglage s'applique et qu'il se modifie (`role="status"` :
 * un changement est annoncé aux lecteurs d'écran), avec une action facultative.
 */
export function StatusBannerLib({ label, text, highlighted = false, action, className = "" }: StatusBannerLibProps) {
    return (
        <div className={`status-banner ${highlighted ? "status-banner--choisi" : ""} ${className}`} role="status">
            <div className="min-w-0">
                <p className="status-banner__etiquette">{label}</p>
                <p className="status-banner__texte">{text}</p>
            </div>
            {action && <ButtonLib text={action.text} icon={action.icon} variant="secondary" size="small" onClick={action.onClick} />}
        </div>
    );
}
