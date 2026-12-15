import React from "react";

export type BareButtonLibProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "type"> & {
    /** Contenu cliquable (badge, image…), rendu tel quel. */
    children: React.ReactNode;
};

/**
 * BareButtonLib
 * Bouton sans habillage autour d'un contenu quelconque : le rend atteignable
 * au clavier (Tab) et cliquable, par exemple comme déclencheur d'une bulle
 * (TooltipLib lui passe ses écouteurs). Pour un bouton avec texte ou icône,
 * c'est ButtonLib.
 */
export function BareButtonLib({ children, className = "", ...props }: BareButtonLibProps) {
    return (
        <button type="button" {...props} className={`bare-button-lib ${className}`.trim()}>
            {children}
        </button>
    );
}
