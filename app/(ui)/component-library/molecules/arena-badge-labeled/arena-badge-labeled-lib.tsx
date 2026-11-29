import React from "react";
import { ArenaBadgeLib, ArenaBadgeLibProps } from "@/app/(ui)/component-library/atoms/arena-badge/arena-badge-lib";
import { ARENA_BADGE_STYLES } from "@/app/(ui)/component-library/atoms/arena-badge/arena-badge-lib.variants";

export type ArenaBadgeLabeledLibProps = ArenaBadgeLibProps;

/**
 * Badge d'arène avec son nom dessous (molécule) : l'atome ArenaBadgeLib et un
 * libellé, de la largeur du badge. Le nom est déjà le nom accessible du badge :
 * le libellé visible n'est pas relu.
 */
export const ArenaBadgeLabeledLib: React.FC<ArenaBadgeLabeledLibProps> = (badge) => {
    const name = badge.label ?? ARENA_BADGE_STYLES[badge.variant].name;
    const size = badge.size ?? 96;

    // Éléments `span` : la molécule peut aller dans un bouton (ArenaBadgeTooltipLib).
    return (
        <span
            className={`arena-badge-labeled-lib${badge.locked ? " arena-badge-labeled-lib--locked" : ""}`}
            style={{ "--arena-badge-size": `${size}px` } as React.CSSProperties}
        >
            <ArenaBadgeLib {...badge} />
            <span className="arena-badge-labeled-lib__label" aria-hidden="true">{name}</span>
        </span>
    );
};
