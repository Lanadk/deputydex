"use client"

import React from 'react';

export interface SpanLibProps {
    /** Contenu à afficher */
    children?: React.ReactNode;
    /** Callback au clic (optionnel) : le texte devient un vrai `<button>` */
    onClick?: () => void;
    /** Nom accessible du bouton, quand son contenu n'en donne pas (icône seule, « × »…) */
    ariaLabel?: string;
    /** Additional classes */
    className?: string;
    /** Additional styles */
    style?: React.CSSProperties;
}

export const SpanLib: React.FC<SpanLibProps> = ({
                                                    children,
                                                    onClick,
                                                    ariaLabel,
                                                    className = '',
                                                    style,
                                                }) => {
    if (onClick) {
        return (
            <button
                type="button"
                className={`span-lib span-lib--clickable ${className}`}
                style={style}
                onClick={onClick}
                aria-label={ariaLabel}
            >
                {children}
            </button>
        );
    }

    return (
        <span className={`span-lib ${className}`} style={style}>
            {children}
        </span>
    );
};
