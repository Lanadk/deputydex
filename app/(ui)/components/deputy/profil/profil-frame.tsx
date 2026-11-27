import React from "react";

/** Ornement d'angle (volute + gemme), orienté par la classe du coin. */
const Corner = ({ position }: { position: 'tl' | 'tr' | 'br' | 'bl' }) => (
    <svg viewBox="0 0 40 40" className={`profil-frame__corner profil-frame__corner--${position}`} aria-hidden="true">
        <path d="M3 37 V12 Q3 3 12 3 H37" className="profil-frame__corner-outer" />
        <path d="M9 37 V15 Q9 9 15 9 H37" className="profil-frame__corner-inner" />
        <rect x="6" y="6" width="9" height="9" transform="rotate(45 10.5 10.5)" className="profil-frame__corner-gem" />
    </svg>
);

export type ProfilFrameProps = {
    /** Titre en bandeau, à cheval sur le bord haut */
    title?: string;
    /** Petit texte à droite du titre, ex. « 5/8 obtenus » */
    aside?: React.ReactNode;
    /** `dark` : fond sombre (en-tête du profil) */
    tone?: 'light' | 'dark';
    id?: string;
    children: React.ReactNode;
};

/**
 * Cadre orné du profil (POC) : triple liseré rouge / jaune / bleu aux couleurs
 * de la carte député, ornements dans les angles, titre en bandeau.
 */
export function ProfilFrame({ title, aside, tone = 'light', id, children }: ProfilFrameProps) {
    return (
        <section id={id} className={`profil-frame profil-frame--${tone}`} aria-label={title}>
            <Corner position="tl" />
            <Corner position="tr" />
            <Corner position="br" />
            <Corner position="bl" />
            {title && (
                <h2 className="profil-frame__ribbon">
                    <span>{title}</span>
                </h2>
            )}
            {aside && <div className="profil-frame__aside">{aside}</div>}
            <div className="profil-frame__body">{children}</div>
        </section>
    );
}
