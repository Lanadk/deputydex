import React from "react";

const PLOTS = ["tl", "tr", "br", "bl"] as const;

/**
 * Cadre d'arène de l'accueil, dans l'esprit d'ArenaFrameLib (fiches député et
 * groupe) mais sans toit : un cadre ardoise à filet rouge, des plots en
 * losange dans les coins, un socle dessous, et l'emblème (un petit logo dans
 * son cartouche) posé à cheval sur le haut du cadre.
 */
export function HomeArene({ embleme, children }: { embleme: React.ReactNode; children: React.ReactNode }) {
    return (
        <div className="home-arene">
            <div className="home-arene__embleme">{embleme}</div>
            {PLOTS.map((position) => (
                <span key={position} className={`home-arene__plot home-arene__plot--${position}`} aria-hidden="true" />
            ))}
            {children}
            <svg viewBox="0 0 80 24" className="home-arene__socle" aria-hidden="true">
                <path d="M40 2 L78 12 L40 22 L2 12 Z" />
            </svg>
        </div>
    );
}
