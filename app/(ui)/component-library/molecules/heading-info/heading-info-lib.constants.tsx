import React from "react";
import { SlidersHorizontal } from "lucide-react";
import { HeadingInfoLib } from "@/app/(ui)/component-library/molecules/heading-info/heading-info-lib";

const CODE_ICONE = `<HeadingInfoLib
  title="Votre barème"
  icon={SlidersHorizontal}
  infoLabel="Pourquoi choisir son barème ?"
  info="Imposer un barème unique serait un choix politique présenté comme une mesure neutre."
/>
`;

const CODE_SIMPLE = `<HeadingInfoLib
  title="Présence en commission"
  infoLabel="Comment est-elle mesurée ?"
  info="Réunions où la personne est notée présente, parmi celles où elle est convoquée."
/>
`;

export const getHeadingInfoSections = () => [
    {
        title: "Avec icône",
        code: CODE_ICONE,
        component: (
            <HeadingInfoLib
                title="Votre barème"
                icon={SlidersHorizontal}
                infoLabel="Pourquoi choisir son barème ?"
                info="Imposer un barème unique serait un choix politique présenté comme une mesure neutre."
            />
        ),
    },
    {
        title: "Sans icône",
        code: CODE_SIMPLE,
        component: (
            <HeadingInfoLib
                title="Présence en commission"
                infoLabel="Comment est-elle mesurée ?"
                info="Réunions où la personne est notée présente, parmi celles où elle est convoquée."
            />
        ),
    },
];
