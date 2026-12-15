"use client";

import React, { useState } from "react";
import { ButtonLib } from "@/app/(ui)/component-library/atoms/button/button-lib";
import { TargetTotalLib } from "@/app/(ui)/component-library/molecules/target-total/target-total-lib";

const CODE = `<TargetTotalLib
  total={total}
  hint="Le barème doit faire 100 % pour être appliqué."
  dirty={total !== applique}
  applyLabel="Appliquer ce barème"
  onApply={appliquer}
  onCancel={annuler}
/>
`;

const CODE_JUSTE = `<TargetTotalLib total={100} hint="…" dirty={false} applyLabel="Appliquer" onApply={appliquer} onCancel={annuler} />
`;

function DemoEcart() {
    const [total, setTotal] = useState(103);
    const [applique, setApplique] = useState(100);
    return (
        <div className="flex flex-col gap-2">
            <div className="flex gap-2">
                <ButtonLib text="− 1" variant="secondary" size="small" onClick={() => setTotal((t) => t - 1)} />
                <ButtonLib text="+ 1" variant="secondary" size="small" onClick={() => setTotal((t) => t + 1)} />
            </div>
            <TargetTotalLib
                total={total}
                hint="Le barème doit faire 100 % pour être appliqué."
                dirty={total !== applique}
                applyLabel="Appliquer ce barème"
                onApply={() => setApplique(total)}
                onCancel={() => setTotal(applique)}
            />
        </div>
    );
}

export const getTargetTotalSections = () => [
    { title: "Écart au total : validation bloquée (− / + pour essayer)", code: CODE, component: <DemoEcart /> },
    {
        title: "Total juste, rien de modifié",
        code: CODE_JUSTE,
        component: (
            <TargetTotalLib total={100} hint="Le barème doit faire 100 % pour être appliqué." dirty={false} applyLabel="Appliquer" onApply={() => {}} onCancel={() => {}} />
        ),
    },
];
