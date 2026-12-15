import React from 'react';
import {IconLibType} from "@/app/(ui)/component-library/types/icons.types";

interface ButtonLibProps {
    /** Texte du bouton */
    text?: string;
    /** Icône à gauche du texte (optionnel) */
    icon?: IconLibType;
    /** Variante visuelle du bouton */
    variant?: 'primary' | 'secondary' | 'tertiary';
    /** Taille du bouton */
    size?: 'small' | 'medium' | 'large';
    /** Callback au clic */
    onClick?: () => void;
    /** Button type */
    type?: "button" | "submit" | "reset";
    /** Disabled mode */
    disabled?: boolean;
    /** Nom accessible, obligatoire pour un bouton sans texte (icône seule). */
    ariaLabel?: string;
    /** Id de l'élément qui décrit le bouton (ex. la raison pour laquelle il est désactivé). */
    ariaDescribedBy?: string;
    /** Classe ajoutée à celles de la variante (forme propre à une molécule). */
    className?: string;
}

export const ButtonLib: React.FC<ButtonLibProps> = ({
                                                        text,
                                                        icon: Icon,
                                                        variant = 'primary',
                                                        size = 'medium',
                                                        onClick,
                                                        type="button",
                                                        disabled = false,
                                                        ariaLabel,
                                                        ariaDescribedBy,
                                                        className = "",
                                                    }) => {
    return (
        <button
            type={type}
            className={`gap-2 btn-lib btn-lib--${variant} btn-lib--${size} ${className}`.trim()}
            onClick={onClick}
            disabled={disabled}
            aria-label={ariaLabel}
            aria-describedby={ariaDescribedBy}
        >
            {Icon && <span><Icon size={size === 'small' ? 16 : size === 'large' ? 24 : 20}/></span>}
            {text && <span>{text}</span>}
        </button>
    );
};