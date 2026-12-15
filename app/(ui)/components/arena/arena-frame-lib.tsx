"use client";

import React from "react";
import { ComingSoonLib } from "@/app/(ui)/component-library/molecules/coming-soon/coming-soon-lib";

/** Couleur du toit : `arene` rouge (défaut), `centre` bleu clair (façon centre de soins). */
export type ArenaTone = "arene" | "centre";

/** Contenu d'une zone flouté sous « Disponible bientôt » (le cadre, lui, reste net). */
export type ArenaFrameComingSoon = {
    /** Mention sur la zone (défaut : « Disponible bientôt ») */
    label?: string;
    /** Intensité du flou, en px (défaut : 6 ; 2 à 3 = léger, on devine le contenu) */
    blur?: number;
};

/**
 * Place du médaillon : `crest` à cheval sur le haut du toit (défaut, le cadre
 * réserve de la place au-dessus), `inline` dans le toit, à gauche (le toit
 * peut alors toucher le haut de la page).
 */
export type ArenaEmblemPlacement = "crest" | "inline";

export type ArenaFrameLibProps = {
    /** Titre, sur le toit ; c'est aussi le nom de la région */
    title: string;
    /** Couleur du toit (défaut : `arene`, rouge) */
    tone?: ArenaTone;
    /** Couleur libre du toit (ex. celle d'un groupe), à la place de `tone` ; texte du toit en blanc */
    roofColor?: string;
    /** Contenu du toit à la place du titre (le titre reste le nom de la région) */
    roof?: React.ReactNode;
    /** Place du médaillon (défaut : `crest`) */
    emblem?: ArenaEmblemPlacement;
    /** Plots en losange dans les coins des zones (défaut : oui) */
    studs?: boolean;
    /** À droite du titre, sur le toit (ex. un compteur) */
    headerAside?: React.ReactNode;
    /**
     * La première zone en colonne étroite à gauche, la suivante à sa droite ;
     * les zones `fullWidth` passent dessous. Sans `aside` : zones empilées.
     */
    aside?: boolean;
    /** Les zones du cadre (`ArenaFrameZoneLib`) */
    children: React.ReactNode;
    className?: string;
};

export type ArenaFrameZoneLibProps = {
    /** id de la zone (ex. cible d'un bouton qui l'ouvre, via aria-controls) */
    id?: string;
    /** Titre de la zone (facultatif) */
    title?: string;
    /** Contenu centré dans la zone (ex. un score) */
    centered?: boolean;
    /** Sur toute la largeur du cadre, sous les autres zones (avec `aside`) */
    fullWidth?: boolean;
    /** Contenu flouté sous « Disponible bientôt ». Absent : rien de flouté. */
    comingSoon?: ArenaFrameComingSoon;
    className?: string;
    children: React.ReactNode;
};

const STUDS = ["tl", "tr", "br", "bl"] as const;

/** Une zone du cadre : bordure bleue, plots en losange dans les coins. */
export function ArenaFrameZoneLib({ id, title, centered = false, fullWidth = false, comingSoon, className = "", children }: ArenaFrameZoneLibProps) {
    const classes = [
        "arena-frame-lib__zone",
        centered ? "arena-frame-lib__zone--centered" : "",
        fullWidth ? "arena-frame-lib__zone--full" : "",
        className,
    ].filter(Boolean).join(" ");
    return (
        <div id={id} className={classes}>
            {STUDS.map((position) => (
                <span key={position} className={`arena-frame-lib__stud arena-frame-lib__stud--${position}`} aria-hidden="true" />
            ))}
            {title && <h4 className="arena-frame-lib__zone-title">{title}</h4>}
            {/* Le contenu prend la hauteur restante sous le titre : un enfant en `h-full`
                (ex. une carte KPI) ne déborde pas du bas de la zone. Flou : le contenu seul. */}
            <div className="arena-frame-lib__zone-body">
                {comingSoon ? <ComingSoonLib label={comingSoon.label} blur={comingSoon.blur}>{children}</ComingSoonLib> : children}
            </div>
        </div>
    );
}

/** Les neuf colonnes du logo de l'Assemblée, réparties sous le fronton. */
const COLUMNS = Array.from({ length: 9 }, (_, i) => 28 + i * 5.5)
    .map((x) => `M${x} 52 L${x} 70`)
    .join(" ");

const ORBITS = "M50 4 A46 46 0 0 0 4 50 M50 96 A46 46 0 0 0 96 50";

/**
 * Médaillon façon PokéStop (disque, deux arcs en orbite) portant le logo de
 * l'Assemblée redessiné : fronton, entablement et neuf colonnes.
 */
const Emblem = () => (
    <svg viewBox="0 0 100 100" className="arena-frame-lib__emblem" aria-hidden="true">
        <path d={ORBITS} className="arena-frame-lib__emblem-orbit-halo" />
        <path d={ORBITS} className="arena-frame-lib__emblem-orbit" />
        <circle cx="50" cy="50" r="38" className="arena-frame-lib__emblem-plate" />
        <circle cx="50" cy="50" r="32.5" className="arena-frame-lib__emblem-ring" />
        <path d="M23 41 L50 28 L77 41 L75 42.5 L75 47 L25 47 L25 42.5 Z" className="arena-frame-lib__emblem-temple" />
        <path d={COLUMNS} className="arena-frame-lib__emblem-columns" />
    </svg>
);

/**
 * Cadre d'arène (template), en forme de petite arène / PokéStop : toit coloré
 * (`tone`) surmonté d'un médaillon (logo de l'Assemblée), zones à bordure bleue
 * (`ArenaFrameZoneLib`), socle en losange. Il ne sait rien de son contenu :
 * l'étui à badges (organisme ArenaBadgeCase) est un de ses usages. Palette 1
 * uniquement. Les zones s'empilent quand le cadre est étroit (container query).
 */
export function ArenaFrameLib({
    title,
    tone = "arene",
    roofColor,
    roof,
    emblem = "crest",
    studs = true,
    headerAside,
    aside = false,
    children,
    className = "",
}: ArenaFrameLibProps) {
    const classes = [
        "arena-frame-lib",
        `arena-frame-lib--${tone}`,
        roofColor ? "arena-frame-lib--roof-color" : "",
        `arena-frame-lib--emblem-${emblem}`,
        studs ? "" : "arena-frame-lib--no-studs",
        className,
    ].filter(Boolean).join(" ");
    return (
        <section
            className={classes}
            aria-label={title}
            style={roofColor ? ({ "--arena-roof-color": roofColor } as React.CSSProperties) : undefined}
        >
            <header className="arena-frame-lib__roof">
                <Emblem />
                {roof ?? <h3 className="arena-frame-lib__title">{title}</h3>}
                {headerAside}
            </header>

            <div className={`arena-frame-lib__body${aside ? " arena-frame-lib__body--aside" : ""}`}>
                {children}
            </div>

            <svg viewBox="0 0 80 24" className="arena-frame-lib__socle" aria-hidden="true">
                <path d="M40 2 L78 12 L40 22 L2 12 Z" />
            </svg>
        </section>
    );
}
