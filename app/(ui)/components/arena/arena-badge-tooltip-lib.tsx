"use client";

import React from "react";
import { BareButtonLib } from "@/app/(ui)/component-library/atoms/bare-button/bare-button-lib";
import { ArenaBadgeLib, ArenaBadgeLibProps } from "@/app/(ui)/components/arena/arena-badge-lib";
import { ARENA_BADGE_STYLES } from "@/app/(ui)/components/arena/arena-badge-lib.variants";
import { ArenaBadgeLabeledLib } from "@/app/(ui)/components/arena/arena-badge-labeled-lib";
import { ArenaBadgeProgressBarLib } from "@/app/(ui)/components/arena/arena-badge-progress-bar-lib";
import { ArenaBadgeStatusLib } from "@/app/(ui)/components/arena/arena-badge-status-lib";
import { TooltipLib, TooltipPlacement } from "@/app/(ui)/component-library/molecules/tooltip/tooltip-lib";

export type ArenaBadgeTooltipLibProps = ArenaBadgeLibProps & {
    /** Badge seul (atome ArenaBadgeLib), sans son nom dessous (molécule ArenaBadgeLabeledLib, par défaut) */
    hideLabel?: boolean;
    /** Ce qu'il faut faire pour obtenir le badge */
    description?: React.ReactNode;
    /** Date d'obtention déjà formatée (ex. « 12 mars 2025 ») ; ignorée si `locked` */
    earnedOn?: string;
    /** Nombre d'obtentions : au-delà d'une, affiché sur le badge (« ×2 ») ; ignoré si `locked` */
    times?: number;
    /** Où en est un badge déjà obtenu (cumul, dernière mesure) ; ignoré avec `locked` */
    detail?: string;
    /** Chaque obtention, une ligne chacune ; remplace la date de la première. Ignoré avec `locked` */
    history?: string[];
    /** Où l'on en est d'un badge pas encore obtenu : texte et part du chemin (0 à 1) ; ignoré sans `locked` */
    progress?: { label: string; ratio: number };
    /** Côté de la bulle (défaut : `top`) */
    placement?: TooltipPlacement;
};

/**
 * Badge d'arène (avec son nom dessous, ou seul avec `hideLabel`) dont la bulle
 * (au survol et au focus clavier) donne le nom du succès, sa règle et son état :
 * obtenu (et quand) ou pas encore. Avec `progress`, un badge pas encore obtenu
 * porte aussi sa barre d'avancement, visible sans survol.
 */
export function ArenaBadgeTooltipLib({
    description,
    earnedOn,
    times = 1,
    detail,
    history,
    progress,
    placement = "top",
    hideLabel = false,
    ...badge
}: ArenaBadgeTooltipLibProps) {
    const name = badge.label ?? ARENA_BADGE_STYLES[badge.variant].name;
    const content = (
        <span className="arena-badge-tooltip-lib__bubble">
            <strong className="arena-badge-tooltip-lib__title">{name}</strong>
            {description && <span>{description}</span>}
            <ArenaBadgeStatusLib locked={badge.locked} earnedOn={earnedOn} times={times} history={history} detail={detail} progress={progress} />
        </span>
    );

    return (
        <TooltipLib content={content} placement={placement} delay={100}>
            {/* Bouton : atteint au clavier (Tab), la bulle s'ouvre au focus. */}
            <BareButtonLib className="arena-badge-tooltip-lib">
                {hideLabel ? <ArenaBadgeLib {...badge} /> : <ArenaBadgeLabeledLib {...badge} />}
                {badge.locked && progress && <ArenaBadgeProgressBarLib ratio={progress.ratio} />}
                {!badge.locked && times > 1 && <span className="arena-badge-tooltip-lib__times">×{times}</span>}
            </BareButtonLib>
        </TooltipLib>
    );
}
