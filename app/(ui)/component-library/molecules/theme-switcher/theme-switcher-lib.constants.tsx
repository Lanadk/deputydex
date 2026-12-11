"use client"

import { ThemeSwitcherLib } from "@/app/(ui)/component-library/molecules/theme-switcher/theme-switcher-lib";

export const THEME_SWITCHER_CODE_DEFAULT = `// Barre latérale ouverte (app-sidebar.tsx)
<ThemeSwitcherLib />`;

export const THEME_SWITCHER_CODE_VERTICAL = `// Barre latérale repliée : une colonne d'icônes
<ThemeSwitcherLib orientation="vertical" />`;

export const getThemeSwitcherSections = () => [
    {
        title: "Horizontal (barre latérale ouverte)",
        description: "Le choix s'applique à tout le site, comme le sélecteur de la barre latérale. Au clavier : Tab pour entrer, flèches pour changer de thème.",
        code: THEME_SWITCHER_CODE_DEFAULT,
        component: <ThemeSwitcherLib />,
    },
    {
        title: "Vertical (barre latérale repliée)",
        code: THEME_SWITCHER_CODE_VERTICAL,
        component: <ThemeSwitcherLib orientation="vertical" />,
    },
];
