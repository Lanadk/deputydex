"use client"

import { ArenaBadgeTooltipLib } from "@/app/(ui)/component-library/organisms/arena-badge-tooltip/arena-badge-tooltip-lib";
import { ArenaBadgeCaseLib } from "@/app/(ui)/component-library/organisms/arena-badge-case/arena-badge-case-lib";
import { DEMO_BADGES } from "@/app/(ui)/component-library/organisms/arena-badge-case/arena-badge-case-lib.constants";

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

export const ARENA_BADGE_TOOLTIP_CASE_CODE = `// Chaque badge de l'étui est un ArenaBadgeTooltipLib.
<ArenaBadgeCaseLib badges={badges} />`;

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
        title: "Dans l'étui d'un député (ArenaBadgeCase) : survoler chaque badge",
        code: ARENA_BADGE_TOOLTIP_CASE_CODE,
        component: <ArenaBadgeCaseLib badges={DEMO_BADGES} />,
    },
];
