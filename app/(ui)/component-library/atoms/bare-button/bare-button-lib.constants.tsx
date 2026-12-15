"use client";

import React, { useState } from "react";
import { BareButtonLib } from "@/app/(ui)/component-library/atoms/bare-button/bare-button-lib";
import { ArenaBadgeLib } from "@/app/(ui)/component-library/atoms/arena-badge/arena-badge-lib";
import { TooltipLib } from "@/app/(ui)/component-library/molecules/tooltip/tooltip-lib";

const CODE_TOOLTIP = `<TooltipLib content="Assidu : présent à 90 % des votes solennels">
  <BareButtonLib aria-label="Badge Assidu">
    <ArenaBadgeLib variant="etoile" />
  </BareButtonLib>
</TooltipLib>
`;

const CODE_CLIC = `<BareButtonLib aria-label="Badge Assidu" onClick={() => setClics((n) => n + 1)}>
  <ArenaBadgeLib variant="etoile" />
</BareButtonLib>
`;

function DemoClic() {
    const [clics, setClics] = useState(0);
    return (
        <div className="flex items-center gap-3">
            <BareButtonLib aria-label="Badge Assidu" onClick={() => setClics((n) => n + 1)}>
                <ArenaBadgeLib variant="etoile" />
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
            <TooltipLib content="Assidu : présent à 90 % des votes solennels">
                <BareButtonLib aria-label="Badge Assidu">
                    <ArenaBadgeLib variant="etoile" />
                </BareButtonLib>
            </TooltipLib>
        ),
    },
    { title: "Contenu cliquable", code: CODE_CLIC, component: <DemoClic /> },
];
