"use client"

import { ArenaBadgeCaseItem, ArenaBadgeCaseLib } from "@/app/(ui)/component-library/organisms/arena-badge-case/arena-badge-case-lib";
import { DEPUTY_ACHIEVEMENTS_PROPOSAL } from "@/app/(ui)/component-library/molecules/arena-badge/arena-badge-lib.constants";

/** Démo : succès d'un député fictif, avec la date des badges obtenus. */
const EARNED_ON: Partial<Record<string, string>> = {
    hemicycle: '3 octobre 2024',
    eclair: '12 mars 2025',
    feuille: '28 janvier 2025',
    octogone: '18 juillet 2024',
    cristal: '9 juin 2025',
    micro: '2 avril 2025',
};

export const DEMO_BADGES: ArenaBadgeCaseItem[] = DEPUTY_ACHIEVEMENTS_PROPOSAL.map(({ variant, label, rule }) => ({
    id: variant,
    variant,
    label,
    description: rule,
    earnedOn: EARNED_ON[variant],
    locked: !EARNED_ON[variant],
}));

export const ARENA_BADGE_CASE_CODE = `<ArenaBadgeCaseLib
    title="Badges"
    badges={[
        { id: "tribun", variant: "micro", label: "Tribun", description: "…", earnedOn: "2 avril 2025" },
        { id: "noctambule", variant: "lune", label: "Noctambule", description: "…", locked: true },
    ]}
/>`;

export const ARENA_BADGE_CASE_LABELS_CODE = `<ArenaBadgeCaseLib badges={badges} badgeSize={80} showLabels />`;

export const ARENA_BADGE_CASE_NARROW_CODE = `<div className="max-w-xs">
    <ArenaBadgeCaseLib badges={badges} badgeSize={48} />
</div>`;

export const ARENA_BADGE_CASE_EMPTY_CODE = `<ArenaBadgeCaseLib badges={[]} />`;

export const getArenaBadgeCaseSections = () => [
    {
        title: "Étui d'un député : survoler chaque badge (ou Tab)",
        code: ARENA_BADGE_CASE_CODE,
        component: <ArenaBadgeCaseLib badges={DEMO_BADGES} />,
    },
    {
        title: "Avec le nom sous chaque badge",
        code: ARENA_BADGE_CASE_LABELS_CODE,
        component: <ArenaBadgeCaseLib badges={DEMO_BADGES} badgeSize={80} showLabels />,
    },
    {
        title: "Colonne étroite : la grille s'adapte à la largeur",
        code: ARENA_BADGE_CASE_NARROW_CODE,
        component: (
            <div className="max-w-xs">
                <ArenaBadgeCaseLib badges={DEMO_BADGES} badgeSize={48} />
            </div>
        ),
    },
    {
        title: "Sans badge",
        code: ARENA_BADGE_CASE_EMPTY_CODE,
        component: <ArenaBadgeCaseLib badges={[]} />,
    },
];
