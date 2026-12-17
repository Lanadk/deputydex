"use client";

import React, { useState } from "react";
import { Star } from "lucide-react";
import { BareButtonLib } from "@/app/(ui)/component-library/atoms/bare-button/bare-button-lib";
import { TooltipLib } from "@/app/(ui)/component-library/molecules/tooltip/tooltip-lib";

const CODE_TOOLTIP = `<TooltipLib content="Favori : ajouté aux favoris">
  <BareButtonLib aria-label="Favori">
    <Star aria-hidden className="size-6" />
  </BareButtonLib>
</TooltipLib>
`;

const CODE_CLIC = `<BareButtonLib aria-label="Favori" onClick={() => setClics((n) => n + 1)}>
  <Star aria-hidden className="size-6" />
</BareButtonLib>
`;

function DemoClic() {
    const [clics, setClics] = useState(0);
    return (
        <div className="flex items-center gap-3">
            <BareButtonLib aria-label="Favori" onClick={() => setClics((n) => n + 1)}>
                <Star aria-hidden className="size-6" />
            </BareButtonLib>
            <span className="text-sm">{clics} clic{clics >= 2 ? "s" : ""}</span>
        </div>
    );
}

export const getBareButtonSections = () => [
    {
        title: "Déclencheur d'une bulle (Tab puis focus clavier)",
        code: CODE_TOOLTIP,
        component: (
            <TooltipLib content="Favori : ajouté aux favoris">
                <BareButtonLib aria-label="Favori">
                    <Star aria-hidden className="size-6" />
                </BareButtonLib>
            </TooltipLib>
        ),
    },
    { title: "Contenu cliquable", code: CODE_CLIC, component: <DemoClic /> },
];
