"use client";

import React, { useState } from "react";
import { RangeStepperLib } from "@/app/(ui)/component-library/molecules/range-stepper/range-stepper-lib";

const CODE = `const [valeur, setValeur] = useState(20);

<RangeStepperLib
  label="Votes solennels"
  description="Votes exprimés parmi les votes solennels où il pouvait voter."
  value={valeur}
  onChange={setValeur}
  max={50}
  valueLabel={valeur === 0 ? "non compté" : \`\${valeur} %\`}
  muted={valeur === 0}
/>
`;

const CODE_PAS = `<RangeStepperLib label="Taille de page" value={valeur} onChange={setValeur} min={5} max={50} step={5} valueLabel={\`\${valeur} lignes\`} />
`;

function DemoPoids() {
    const [valeur, setValeur] = useState(20);
    return (
        <div className="max-w-sm">
            <RangeStepperLib
                label="Votes solennels"
                description="Votes exprimés parmi les votes solennels où il pouvait voter."
                value={valeur}
                onChange={setValeur}
                max={50}
                valueLabel={valeur === 0 ? "non compté" : `${valeur} %`}
                muted={valeur === 0}
            />
        </div>
    );
}

function DemoPas() {
    const [valeur, setValeur] = useState(15);
    return (
        <div className="max-w-sm">
            <RangeStepperLib label="Taille de page" value={valeur} onChange={setValeur} min={5} max={50} step={5} valueLabel={`${valeur} lignes`} />
        </div>
    );
}

export const getRangeStepperSections = () => [
    { title: "Poids en %, 0 affiché en retrait", code: CODE, component: <DemoPoids /> },
    { title: "Pas de 5, minimum non nul", code: CODE_PAS, component: <DemoPas /> },
];
