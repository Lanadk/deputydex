"use client"

import { ArenaBadgeTooltipLib } from "@/app/(ui)/component-library/organisms/arena-badge-tooltip/arena-badge-tooltip-lib";
import { DEPUTY_ACHIEVEMENTS_PROPOSAL } from "@/app/(ui)/component-library/molecules/arena-badge-labeled/arena-badge-labeled-lib.constants";

export const ARENA_BADGE_TOOLTIP_CODE = `<ArenaBadgeTooltipLib
    variant="eclair"
    label="Frondeur"
    description="A voté contre la position majoritaire de son groupe sur au moins 50 scrutins."
    earnedOn="12 mars 2025"
/>`;

export const ARENA_BADGE_TOOLTIP_LOCKED_CODE = `<ArenaBadgeTooltipLib
    variant="lune"
    label="Noctambule"
    description="A voté lors de 20 scrutins tenus après minuit."
    locked
/>`;

export const ARENA_BADGE_TOOLTIP_ALL_CODE = `{achievements.map(({ variant, label, rule }) => (
    <ArenaBadgeTooltipLib key={variant} variant={variant} label={label} description={rule} placement="bottom" />
))}`;

export const getArenaBadgeTooltipSections = () => [
    {
        title: "Survoler le badge, ou y aller avec Tab (Échap ferme la bulle)",
        code: ARENA_BADGE_TOOLTIP_CODE,
        component: (
            <div className="py-10">
                <ArenaBadgeTooltipLib
                    variant="eclair"
                    label="Frondeur"
                    description="A voté contre la position majoritaire de son groupe sur au moins 50 scrutins."
                    earnedOn="12 mars 2025"
                />
            </div>
        ),
    },
    {
        title: "Badge pas encore obtenu",
        code: ARENA_BADGE_TOOLTIP_LOCKED_CODE,
        component: (
            <div className="py-10">
                <ArenaBadgeTooltipLib
                    variant="lune"
                    label="Noctambule"
                    description="A voté lors de 20 scrutins tenus après minuit."
                    locked
                />
            </div>
        ),
    },
    {
        title: "Tous les badges disponibles : survoler chaque badge",
        code: ARENA_BADGE_TOOLTIP_ALL_CODE,
        component: (
            <div className="flex flex-wrap gap-6">
                {DEPUTY_ACHIEVEMENTS_PROPOSAL.map(({ variant, label, rule }) => (
                    <ArenaBadgeTooltipLib key={variant} variant={variant} label={label} description={rule} placement="bottom" />
                ))}
            </div>
        ),
    },
];
