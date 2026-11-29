"use client";

import React from "react";
import {
    ArenaBadgeTooltipLib,
    ArenaBadgeTooltipLibProps,
} from "@/app/(ui)/component-library/organisms/arena-badge-tooltip/arena-badge-tooltip-lib";

/** Un badge de l'étui : variant, nom, règle, obtenu ou non (et quand). */
export type ArenaBadgeCaseItem = Omit<ArenaBadgeTooltipLibProps, "size" | "hideLabel" | "placement"> & {
    /** Clé stable du succès (ex. « tribun ») */
    id: string;
};

export type ArenaBadgeCaseLibProps = {
    /** Titre de l'étui (défaut : « Badges ») */
    title?: string;
    badges: ArenaBadgeCaseItem[];
    /** Taille de chaque badge, en px (défaut : 64) */
    badgeSize?: number;
    /** Nom sous chaque badge (défaut : non, il est dans la bulle) */
    showLabels?: boolean;
    /** Compteur « x / n obtenus » et sa barre (défaut : oui) */
    showProgress?: boolean;
    /** Texte quand il n'y a aucun badge */
    emptyLabel?: string;
    className?: string;
};

const STUDS = ["tl", "tr", "br", "bl"] as const;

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
    <svg viewBox="0 0 100 100" className="arena-badge-case-lib__emblem" aria-hidden="true">
        <path d={ORBITS} className="arena-badge-case-lib__emblem-orbit-halo" />
        <path d={ORBITS} className="arena-badge-case-lib__emblem-orbit" />
        <circle cx="50" cy="50" r="38" className="arena-badge-case-lib__emblem-plate" />
        <circle cx="50" cy="50" r="32.5" className="arena-badge-case-lib__emblem-ring" />
        <path d="M23 41 L50 28 L77 41 L75 42.5 L75 47 L25 47 L25 42.5 Z" className="arena-badge-case-lib__emblem-temple" />
        <path d={COLUMNS} className="arena-badge-case-lib__emblem-columns" />
    </svg>
);

/**
 * Étui à badges d'arène, en forme de petite arène / PokéStop : toit rouge
 * surmonté d'un médaillon, plateau sombre, socle en losange. Palette 1
 * uniquement, tons foncés (rouge, bleu, ardoise). Compteur d'obtention.
 * Chaque badge donne sa règle au survol et au clavier (ArenaBadgeTooltipLib).
 * La grille remplit la largeur disponible : l'étui tient aussi bien dans une
 * colonne étroite que sur toute la largeur d'une section.
 */
export function ArenaBadgeCaseLib({
    title = "Badges",
    badges,
    badgeSize = 64,
    showLabels = false,
    showProgress = true,
    emptyLabel = "Aucun badge pour le moment.",
    className = "",
}: ArenaBadgeCaseLibProps) {
    const earned = badges.filter((b) => !b.locked).length;
    const total = badges.length;
    const percent = total > 0 ? Math.round((100 * earned) / total) : 0;

    return (
        <section className={`arena-badge-case-lib ${className}`} aria-label={title}>
            <header className="arena-badge-case-lib__roof">
                <Emblem />
                <h3 className="arena-badge-case-lib__title">{title}</h3>
                {showProgress && total > 0 && (
                    <div className="arena-badge-case-lib__progress">
                        <span className="arena-badge-case-lib__count">
                            {earned} / {total} obtenus
                        </span>
                        <span
                            className="arena-badge-case-lib__bar"
                            role="progressbar"
                            aria-label="Badges obtenus"
                            aria-valuemin={0}
                            aria-valuemax={total}
                            aria-valuenow={earned}
                        >
                            <span className="arena-badge-case-lib__bar-fill" style={{ width: `${percent}%` }} />
                        </span>
                    </div>
                )}
            </header>

            <div className="arena-badge-case-lib__plateau">
                {STUDS.map((position) => (
                    <span key={position} className={`arena-badge-case-lib__stud arena-badge-case-lib__stud--${position}`} aria-hidden="true" />
                ))}

                {total === 0 ? (
                    <p className="arena-badge-case-lib__empty">{emptyLabel}</p>
                ) : (
                    <ul
                        className="arena-badge-case-lib__grid"
                        style={{ "--arena-badge-case-size": `${badgeSize}px` } as React.CSSProperties}
                    >
                        {badges.map(({ id, ...badge }) => (
                            <li key={id} className="arena-badge-case-lib__slot">
                                <ArenaBadgeTooltipLib {...badge} size={badgeSize} hideLabel={!showLabels} placement="bottom" />
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <svg viewBox="0 0 80 24" className="arena-badge-case-lib__socle" aria-hidden="true">
                <path d="M40 2 L78 12 L40 22 L2 12 Z" />
            </svg>
        </section>
    );
}
