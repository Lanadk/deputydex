"use client";

import React, { useEffect, useRef, useState } from "react";

interface FicheStickyHeaderProps {
    /** Photo du député ou logo du groupe, en petit. */
    image: React.ReactNode;
    nom: string;
    /** Barre d'onglets, collée avec l'identité. */
    children: React.ReactNode;
}

/**
 * En-tête collant d'une fiche (député, groupe) : les onglets restent en haut
 * de l'écran au défilement et, une fois le toit sorti de l'écran, la photo et
 * le nom s'y ajoutent pour qu'on sache toujours de qui on parle.
 */
export function FicheStickyHeader({ image, nom, children }: FicheStickyHeaderProps) {
    const sentinelle = useRef<HTMLDivElement>(null);
    const [colle, setColle] = useState(false);

    useEffect(() => {
        const el = sentinelle.current;
        if (!el || typeof IntersectionObserver === "undefined") return;
        // La sentinelle, posée juste au-dessus de la ligne de collage, sort par le haut de l'écran quand l'en-tête se colle.
        const observer = new IntersectionObserver(([entry]) => {
            if (entry) setColle(!entry.isIntersecting && entry.boundingClientRect.top < 0);
        });
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return (
        <div className={`fiche-sticky-header${colle ? " fiche-sticky-header--stuck" : ""}`}>
            <div ref={sentinelle} aria-hidden="true" className="fiche-sticky-header__sentinelle" />
            {/* Rappel visuel du toit (h1 déjà lu plus haut) : caché aux lecteurs d'écran. */}
            <div className="fiche-sticky-header__identite" aria-hidden="true">
                <span className="fiche-sticky-header__image">{image}</span>
                <span className="fiche-sticky-header__nom">{nom}</span>
            </div>
            <div className="min-w-0 flex-1">{children}</div>
        </div>
    );
}
