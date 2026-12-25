"use client";

import React, { useState } from "react";
import { StepperLib } from "@/app/(ui)/component-library/molecules/stepper/stepper-lib";

function Demo() {
    const [index, setIndex] = useState(0);
    return <StepperLib index={index} total={4} onChange={setIndex} />;
}

export const getStepperSections = () => [
    { title: "Quatre étapes", code: `<StepperLib index={index} total={4} onChange={setIndex} />`, component: <Demo /> },
];
