"use client"

import {
    GroupMiniCardLib,
    GroupMiniCardTheme,
} from "@/app/(ui)/component-library/molecules/group-mini-card/group-mini-card-lib";

const DEMO_THEMES = {
    ALPHA: { bg: ["var(--chart-1)", "var(--chart-6)"], text: "var(--ui-white)" },
    BETA: { bg: ["var(--chart-2)", "var(--chart-7)"], text: "var(--ui-white)" },
    GAMMA: { bg: ["var(--chart-3)", "var(--chart-8)"], text: "var(--ui-ink)" },
    DELTA: { bg: ["var(--chart-4)", "var(--chart-5)"], text: "var(--ui-white)" },
} satisfies Record<string, GroupMiniCardTheme>;

export const GROUP_MINI_CARD_CODE = `const theme = { bg: ["var(--chart-1)", "var(--chart-6)"], text: "var(--ui-white)" };

<GroupMiniCardLib
    theme={theme}
    chip="ALPHA"
    name="Prénom Nom"
    subtitle="Membre"
    image="/photos/prenom-nom.png" // facultatif : silhouette sans photo
/>
`;

export const GROUP_MINI_CARD_SIZES_CODE = `<GroupMiniCardLib theme={...} chip="BETA" name="Taille sm" subtitle="Par défaut" />
<GroupMiniCardLib theme={...} chip="GAMMA" name="Taille md" subtitle="Panneau de détail" size="md" />
`;

export const getGroupMiniCardSections = () => [
    {
        title: "Usage basique (une couleur par groupe)",
        code: GROUP_MINI_CARD_CODE,
        component: (
            <div className="flex flex-wrap gap-4">
                {Object.entries(DEMO_THEMES).map(([code, theme]) => (
                    <GroupMiniCardLib
                        key={code}
                        theme={theme}
                        chip={code}
                        name="Prénom Nom"
                        subtitle="Membre"
                    />
                ))}
            </div>
        ),
    },
    {
        title: "Tailles sm et md",
        code: GROUP_MINI_CARD_SIZES_CODE,
        component: (
            <div className="flex flex-wrap items-end gap-4">
                <GroupMiniCardLib theme={DEMO_THEMES.BETA} chip="BETA" name="Taille sm" subtitle="Par défaut" />
                <GroupMiniCardLib theme={DEMO_THEMES.GAMMA} chip="GAMMA" name="Taille md" subtitle="Panneau de détail" size="md" />
            </div>
        ),
    },
];
