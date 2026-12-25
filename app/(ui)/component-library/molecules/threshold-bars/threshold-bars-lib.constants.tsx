import React from "react";
import { ThresholdBarsLib } from "@/app/(ui)/component-library/molecules/threshold-bars/threshold-bars-lib";

const BARS = [{ name: "Exemple A", value: 80, tone: "strong" as const, display: "80 %" }, { name: "Exemple B", value: 45, tone: "second" as const, display: "45 %" }];

export const getThresholdBarsSections = () => [
    {
        title: "Deux valeurs face à un seuil",
        code: `<ThresholdBarsLib bars={bars} threshold={{ value: 66.7, name: "le seuil" }} />`,
        component: <ThresholdBarsLib bars={BARS} threshold={{ value: 66.7, name: "le seuil" }} />,
    },
];
