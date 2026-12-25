"use client";

import React, { useState } from "react";
import { StepListLib } from "@/app/(ui)/component-library/molecules/step-list/step-list-lib";

const STEPS = [{ title: "Rassembler", text: "Les données de départ." }, { title: "Calculer", text: "Le résultat." }];

function Demo() {
    const [active, setActive] = useState(0);
    return <StepListLib steps={STEPS} active={active} onSelect={setActive} />;
}

export const getStepListSections = () => [
    { title: "Deux étapes", code: `<StepListLib steps={steps} active={active} onSelect={setActive} />`, component: <Demo /> },
];
