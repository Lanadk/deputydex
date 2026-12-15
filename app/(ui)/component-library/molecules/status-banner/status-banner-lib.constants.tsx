"use client";

import React, { useState } from "react";
import { RotateCcw } from "lucide-react";
import { StatusBannerLib } from "@/app/(ui)/component-library/molecules/status-banner/status-banner-lib";

const CODE_DEFAUT = `<StatusBannerLib
  label="Barème par défaut"
  text="Le barème proposé par DeputyDex. Choisissez un scénario ou réglez les poids : le score suivra."
/>
`;

const CODE_CHOISI = `<StatusBannerLib
  label="Votre choix : Contrôler le Gouvernement"
  text="Le score affiché suit ce scénario. Modifiable à tout moment."
  highlighted
  action={{ text: "Barème par défaut", icon: RotateCcw, onClick: revenir }}
/>
`;

function DemoChoisi() {
    const [choisi, setChoisi] = useState(true);
    return choisi ? (
        <StatusBannerLib
            label="Votre choix : Contrôler le Gouvernement"
            text="Le score affiché suit ce scénario. Modifiable à tout moment."
            highlighted
            action={{ text: "Barème par défaut", icon: RotateCcw, onClick: () => setChoisi(false) }}
        />
    ) : (
        <StatusBannerLib
            label="Barème par défaut"
            text="Le barème proposé par DeputyDex. Choisissez un scénario ou réglez les poids : le score suivra."
            action={{ text: "Revoir le choix", onClick: () => setChoisi(true) }}
        />
    );
}

export const getStatusBannerSections = () => [
    {
        title: "Valeur par défaut",
        code: CODE_DEFAUT,
        component: (
            <StatusBannerLib
                label="Barème par défaut"
                text="Le barème proposé par DeputyDex. Choisissez un scénario ou réglez les poids : le score suivra."
            />
        ),
    },
    {
        title: "Choix de l'utilisateur, avec retour au défaut",
        code: CODE_CHOISI,
        component: <DemoChoisi />,
    },
];
