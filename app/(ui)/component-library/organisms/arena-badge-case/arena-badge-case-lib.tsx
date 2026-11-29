"use client";

import React from "react";
import {
    ArenaBadgeTooltipLib,
    ArenaBadgeTooltipLibProps,
} from "@/app/(ui)/component-library/organisms/arena-badge-tooltip/arena-badge-tooltip-lib";
import {
    ArenaFrameLib,
    ArenaFrameZoneLib,
    ArenaTone,
} from "@/app/(ui)/component-library/template/arena-frame/arena-frame-lib";

export type { ArenaTone } from "@/app/(ui)/component-library/template/arena-frame/arena-frame-lib";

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

export type ArenaZoneKind = "score" | "badges" | "details";

export type ArenaComingSoon = {
    /** Mention sur chaque zone floutée (défaut : « Disponible bientôt ») */
    label?: string;
    /** Intensité du flou, en px (défaut : 6 ; 2 à 3 = léger, on devine le contenu) */
    blur?: number;
    /** Zones à flouter (défaut : toutes) */
    zones?: ArenaZoneKind[];
};

/**
 * Étui à badges d'arène (organisme), dans le cadre d'arène (template
 * ArenaFrameLib) : compteur d'obtention sur le toit, badges dans une zone.
 * Chaque badge donne sa règle au survol et au clavier (ArenaBadgeTooltipLib).
 *
 * Seul, c'est un étui à badges. Avec `score` et / ou `details`, c'est une carte
 * d'arène : score à gauche, badges à droite, détail dessous sur toute la
 * largeur ; les zones s'empilent quand la carte est étroite.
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
    const flou = (kind: ArenaZoneKind) =>
        comingSoon != null && (comingSoon.zones ?? ["score", "badges", "details"]).includes(kind)
            ? { label: comingSoon.label, blur: comingSoon.blur }
            : undefined;

    const progression = showProgress && total > 0 && (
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
    );

    return (
        <ArenaFrameLib
            title={title}
            tone={tone}
            headerAside={progression}
            aside={score != null}
            className={`arena-badge-case-lib ${className}`}
        >
            {score != null && (
                <ArenaFrameZoneLib centered comingSoon={flou("score")} className="arena-badge-case-lib__zone--score">
                    {score}
                </ArenaFrameZoneLib>
            )}

            <ArenaFrameZoneLib title={multiZones ? badgesTitle : undefined} comingSoon={flou("badges")} className="arena-badge-case-lib__zone--badges">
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
            </ArenaFrameZoneLib>

            {details != null && (
                <ArenaFrameZoneLib fullWidth comingSoon={flou("details")} className="arena-badge-case-lib__zone--details">
                    {details}
                </ArenaFrameZoneLib>
            )}
        </ArenaFrameLib>
    );
}
