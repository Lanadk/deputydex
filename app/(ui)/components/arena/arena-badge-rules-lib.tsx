import React from "react";
import { ArenaBadgeLib } from "@/app/(ui)/components/arena/arena-badge-lib";
import type { ArenaBadgeCaseItem } from "@/app/(ui)/components/arena/arena-badge-case-lib";
import { ArenaBadgeStatusLib } from "@/app/(ui)/components/arena/arena-badge-status-lib";

/** La liste des badges avec, pour chacun, sa règle et son état : obtenus d'abord. */
export function ArenaBadgeRulesLib({ badges }: { badges: ArenaBadgeCaseItem[] }) {
    const ordered = [...badges.filter((b) => !b.locked), ...badges.filter((b) => b.locked)];

    return (
        <ul className="arena-badge-rules-lib">
            {ordered.map((badge) => (
                <li key={badge.id} className="arena-badge-rules-lib__item">
                    <ArenaBadgeLib variant={badge.variant} label={badge.label} locked={badge.locked} size={40} />
                    <div className="arena-badge-rules-lib__text">
                        <strong>{badge.label}</strong>
                        {badge.description && <span className="arena-badge-rules-lib__rule">{badge.description}</span>}
                        <ArenaBadgeStatusLib {...badge} />
                    </div>
                </li>
            ))}
        </ul>
    );
}
