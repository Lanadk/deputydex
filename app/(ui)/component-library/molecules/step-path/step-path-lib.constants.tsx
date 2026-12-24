"use client";

import React, { useState } from "react";
import { StepPathLib } from "@/app/(ui)/component-library/molecules/step-path/step-path-lib";

const STEPS = [{ id: "a", label: "Découvrir" }, { id: "b", label: "Essayer" }, { id: "c", label: "Valider" }];

export const STEP_PATH_CODE = `<StepPathLib steps={steps} activeId={actif} doneIds={vus} onChange={ouvrir} ariaLabel="Parcours" />`;

function Demo() {
    const [actif, setActif] = useState("b");
    return <StepPathLib steps={STEPS} activeId={actif} doneIds={["a"]} onChange={setActif} ariaLabel="Parcours de démonstration" />;
}

export const getStepPathSections = () => [{ title: "Trois étapes", code: STEP_PATH_CODE, component: <Demo /> }];
