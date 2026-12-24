import React from "react";
import { Mic } from "lucide-react";
import { HeroPanelLib } from "@/app/(ui)/component-library/molecules/hero-panel/hero-panel-lib";

export const getHeroPanelSections = () => [
    {
        title: "En-tête d'une page",
        code: `<HeroPanelLib eyebrow="Rubrique" icon={Mic} title="Titre de la page" color="var(--lana-chart-1)">…</HeroPanelLib>`,
        component: (
            <HeroPanelLib eyebrow="Rubrique" icon={Mic} title="Titre de la page" color="var(--lana-chart-1)">
                <p>Une phrase qui appartient à l&apos;en-tête.</p>
            </HeroPanelLib>
        ),
    },
];
