"use client"

import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";

export const PAGE_HEADER_CODE_BASIC = `<PageHeader
  title="Titre de la page"
  subtitle="Description ou sous-titre de la page"
/>`;

export const PAGE_HEADER_CODE_USE_CASE = `// Dans la page Button
<PageHeader
  title="Button"
  subtitle="Composant bouton avec différentes variantes et options"
/>

// Dans la page Input
<PageHeader
  title="Input"
  subtitle="Composant input pour recherche, filtres et saisie"
/>

// Dans la page Avatar
<PageHeader
  title="Avatar"
  subtitle="Composant avatar rond avec photo ou initiales en fallback"
/>`;

const COLLAPSIBLE_SUBTITLE = "Les commandes de la boutique : statut de chaque commande et détail de chaque article. Par défaut, seules les commandes importantes sont affichées : commandes express, retours et commandes groupées.";

export const PAGE_HEADER_CODE_COLLAPSIBLE = `<PageHeaderLib
  collapsible
  title="Messages"
  subtitle="Les commandes de la boutique : …"
/>`;

export const getPageHeaderSections = () => [
    {
        title: "Usage basique",
        code: PAGE_HEADER_CODE_BASIC,
        component: (
            <PageHeaderLib
                title="Titre de la page"
                subtitle="Description ou sous-titre de la page"
            />
        )
    },
    {
        title: "Sous-titre repliable sur téléphone (pages listes, réduire la fenêtre sous 640 px)",
        code: PAGE_HEADER_CODE_COLLAPSIBLE,
        component: (
            <PageHeaderLib
                collapsible
                title="Messages"
                subtitle={COLLAPSIBLE_SUBTITLE}
            />
        )
    },
    {
        title: "Exemples réels (pages de composants)",
        code: PAGE_HEADER_CODE_USE_CASE,
        component: (
            <div className="space-y-8">
                <PageHeaderLib
                    title="Button"
                    subtitle="Composant bouton avec différentes variantes et options"
                />
                <PageHeaderLib
                    title="Input"
                    subtitle="Composant input pour recherche, filtres et saisie"
                />
                <PageHeaderLib
                    title="Avatar"
                    subtitle="Composant avatar rond avec photo ou initiales en fallback"
                />
            </div>
        )
    }
];