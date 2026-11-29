"use client"

import { ArenaBadgeLib } from "@/app/(ui)/component-library/atoms/arena-badge/arena-badge-lib";
import { ARENA_BADGE_VARIANTS } from "@/app/(ui)/component-library/atoms/arena-badge/arena-badge-lib.variants";

// La médaille seule (atome). Avec son nom dessous : molécule ArenaBadgeLabeled ;
// avec sa bulle : organisme ArenaBadgeTooltip ; rangée dans un étui : organisme ArenaBadgeCase.

export const ARENA_BADGE_CODE_VARIANTS = ARENA_BADGE_VARIANTS
    .map((variant) => `<ArenaBadgeLib variant="${variant}" />`)
    .join('\n');

export const ARENA_BADGE_CODE_SIZES = `<ArenaBadgeLib variant="etoile" size={48} />
<ArenaBadgeLib variant="etoile" size={96} />
<ArenaBadgeLib variant="etoile" size={144} />`;

export const ARENA_BADGE_CODE_LOCKED = `<ArenaBadgeLib variant="hemicycle" label="Pilier de l'hémicycle" />
<ArenaBadgeLib variant="lune" label="Noctambule" locked />`;

export const getArenaBadgeSections = () => [
    {
        title: `Les ${ARENA_BADGE_VARIANTS.length} variants`,
        code: ARENA_BADGE_CODE_VARIANTS,
        component: (
            <div className="flex flex-wrap gap-6">
                {ARENA_BADGE_VARIANTS.map((variant) => (
                    <ArenaBadgeLib key={variant} variant={variant} />
                ))}
            </div>
        ),
    },
    {
        title: "Tailles",
        code: ARENA_BADGE_CODE_SIZES,
        component: (
            <div className="flex items-end gap-6">
                <ArenaBadgeLib variant="etoile" size={48} />
                <ArenaBadgeLib variant="etoile" size={96} />
                <ArenaBadgeLib variant="etoile" size={144} />
            </div>
        ),
    },
    {
        title: "Obtenu / non obtenu (le nom reste le nom accessible, sans texte visible)",
        code: ARENA_BADGE_CODE_LOCKED,
        component: (
            <div className="flex gap-6">
                <ArenaBadgeLib variant="hemicycle" label="Pilier de l'hémicycle" />
                <ArenaBadgeLib variant="lune" label="Noctambule" locked />
            </div>
        ),
    },
];
