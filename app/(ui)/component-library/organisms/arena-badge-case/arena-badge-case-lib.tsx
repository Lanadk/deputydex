"use client";

import React from "react";
import { ComingSoonLib } from "@/app/(ui)/component-library/molecules/coming-soon/coming-soon-lib";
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
    /**
     * Zone à gauche des badges (ex. carte de score). Avec `score` ou
     * `details`, l'étui devient une carte d'arène en trois zones.
     */
    score?: React.ReactNode;
    /** Zone sous le score et les badges, sur toute la largeur (ex. détail du score). */
    details?: React.ReactNode;
    /** Titre de la zone des badges, quand il y a d'autres zones (défaut : « Badges ») */
    badgesTitle?: string;
    /** Zones floutées sous « Disponible bientôt » (contenu à venir). Absent : rien de flouté. */
    comingSoon?: ArenaComingSoon;
    /** Couleur du toit : `arene` rouge (défaut, député), `centre` bleu clair (groupe, façon centre de soins). */
    tone?: ArenaTone;
    className?: string;
};

export type ArenaTone = "arene" | "centre";

export type ArenaZoneKind = "score" | "badges" | "details";

export type ArenaComingSoon = {
    /** Mention sur chaque zone floutée (défaut : « Disponible bientôt ») */
    label?: string;
    /** Intensité du flou, en px (défaut : 6 ; 2 à 3 = léger, on devine le contenu) */
    blur?: number;
    /** Zones à flouter (défaut : toutes) */
    zones?: ArenaZoneKind[];
};

const STUDS = ["tl", "tr", "br", "bl"] as const;

/**
 * Une zone de l'arène : bordure bleue, plots en losange dans les coins. Son
 * contenu est flouté si `comingSoon` la vise (le cadre, lui, reste net).
 */
const Zone = ({ kind, comingSoon, children }: { kind: ArenaZoneKind; comingSoon?: ArenaComingSoon; children: React.ReactNode }) => {
    const floutee = comingSoon != null && (comingSoon.zones ?? ["score", "badges", "details"]).includes(kind);
    return (
        <div className={`arena-badge-case-lib__zone arena-badge-case-lib__zone--${kind}`}>
            {STUDS.map((position) => (
                <span key={position} className={`arena-badge-case-lib__stud arena-badge-case-lib__stud--${position}`} aria-hidden="true" />
            ))}
            {floutee
                ? <ComingSoonLib label={comingSoon.label} blur={comingSoon.blur}>{children}</ComingSoonLib>
                : children}
        </div>
    );
};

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
 * (bleu clair avec `tone="centre"`) surmonté d'un médaillon (logo de
 * l'Assemblée), zones à bordure bleue, socle en losange. Palette 1 uniquement
 * (rouge, bleu, ardoise). Compteur d'obtention.
 * Chaque badge donne sa règle au survol et au clavier (ArenaBadgeTooltipLib).
 *
 * Seul, c'est un étui à badges. Avec `score` et / ou `details`, c'est une carte
 * d'arène : score à gauche, badges à droite, détail dessous sur toute la
 * largeur ; les zones s'empilent quand la carte est étroite (container query).
 */
export function ArenaBadgeCaseLib({
    title = "Badges",
    badges,
    badgeSize = 64,
    showLabels = false,
    showProgress = true,
    emptyLabel = "Aucun badge pour le moment.",
    score,
    details,
    badgesTitle = "Badges",
    comingSoon,
    tone = "arene",
    className = "",
}: ArenaBadgeCaseLibProps) {
    const multiZones = score != null || details != null;
    // Badges obtenus d'abord, non obtenus (grisés) à la fin ; ordre d'origine conservé dans chaque groupe.
    const ordered = [...badges.filter((b) => !b.locked), ...badges.filter((b) => b.locked)];
    const earned = badges.filter((b) => !b.locked).length;
    const total = badges.length;
    const percent = total > 0 ? Math.round((100 * earned) / total) : 0;

    return (
        <section className={`arena-badge-case-lib arena-badge-case-lib--${tone} ${className}`} aria-label={title}>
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

            <div className={`arena-badge-case-lib__body${score != null ? " arena-badge-case-lib__body--with-score" : ""}`}>
                {score != null && <Zone kind="score" comingSoon={comingSoon}>{score}</Zone>}

                <Zone kind="badges" comingSoon={comingSoon}>
                    {multiZones && <h4 className="arena-badge-case-lib__zone-title">{badgesTitle}</h4>}
                    {total === 0 ? (
                        <p className="arena-badge-case-lib__empty">{emptyLabel}</p>
                    ) : (
                        <ul
                            className="arena-badge-case-lib__grid"
                            style={{
                                "--arena-badge-case-size": `${badgeSize}px`,
                                // Carte d'arène : deux rangées au plus quand la place le permet,
                                // pour que les badges occupent la hauteur de la zone score.
                                ...(score != null && { "--arena-badge-case-cols": Math.ceil(total / 2) }),
                            } as React.CSSProperties}
                        >
                            {ordered.map(({ id, ...badge }) => (
                                <li key={id} className="arena-badge-case-lib__slot">
                                    <ArenaBadgeTooltipLib {...badge} size={badgeSize} hideLabel={!showLabels} placement="bottom" />
                                </li>
                            ))}
                        </ul>
                    )}
                </Zone>

                {details != null && <Zone kind="details" comingSoon={comingSoon}>{details}</Zone>}
            </div>

            <svg viewBox="0 0 80 24" className="arena-badge-case-lib__socle" aria-hidden="true">
                <path d="M40 2 L78 12 L40 22 L2 12 Z" />
            </svg>
        </section>
    );
}
