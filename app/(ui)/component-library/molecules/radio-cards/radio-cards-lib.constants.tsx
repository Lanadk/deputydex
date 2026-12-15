"use client";

import React, { useState } from "react";
import { RadioCardOption, RadioCardsLib } from "@/app/(ui)/component-library/molecules/radio-cards/radio-cards-lib";

const OPTIONS: RadioCardOption[] = [
    { id: "equilibre", label: "Équilibré", description: "Le vote d'abord, puis la commission, puis chaque forme d'initiative.", badge: "par défaut" },
    { id: "presence", label: "Présence et votes", description: "Être là quand l'Assemblée décide, en séance comme en commission." },
    { id: "loi", label: "Faire la loi", description: "Écrire et améliorer les textes : amendements, rapports." },
    { id: "controle", label: "Contrôler le Gouvernement", description: "Questionner et débattre : questions et prises de parole." },
];

const CODE = `const [choix, setChoix] = useState<string | null>("equilibre");

<RadioCardsLib
  legend="Scénarios"
  options={[
    { id: "equilibre", label: "Équilibré", description: "…", badge: "par défaut" },
    { id: "presence", label: "Présence et votes", description: "…" },
  ]}
  value={choix}
  onSelect={setChoix}
/>
`;

const CODE_AUCUN = `<RadioCardsLib legend="Scénarios" options={options} value={null} onSelect={choisir} />
`;

function Demo({ initial }: { initial: string | null }) {
    const [choix, setChoix] = useState<string | null>(initial);
    return <RadioCardsLib legend="Scénarios" options={OPTIONS} value={choix} onSelect={setChoix} />;
}

export const getRadioCardsSections = () => [
    {
        title: "Une option choisie (deux colonnes sur téléphone)",
        code: CODE,
        component: <Demo initial="equilibre" />,
    },
    {
        title: "Aucune option choisie (réglage fait à la main)",
        code: CODE_AUCUN,
        component: <Demo initial={null} />,
    },
];
