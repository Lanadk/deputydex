"use client";

import React from "react";
import { InfoTipLib } from "@/app/(ui)/component-library/molecules/info-tip/info-tip-lib";

const CODE_ICONE = `<p>
  Trésorerie <InfoTipLib subject="Trésorerie">La trésorerie gère le budget de l'association.</InfoTipLib>
</p>`;

const CODE_LABEL = `<InfoTipLib label="Définition : ministre délégué" subject="Ministre délégué">
  Membre du Gouvernement chargé d'une partie des attributions d'un ministre.
</InfoTipLib>`;

const CODE_RICHE = `<InfoTipLib subject="Trésorerie" align="end">
  <span className="block">La trésorerie gère le budget de l'association.</span>
  <span className="mt-1 block text-xs text-subtitle-accent">Source : Règlement, art. 15</span>
</InfoTipLib>`;

export const getInfoTipSections = () => [
    {
        title: "Icône seule, à côté d'un intitulé (clic ou Entrée : ouvre ; Échap ou clic ailleurs : ferme)",
        code: CODE_ICONE,
        component: (
            <p className="text-sm">
                Trésorerie <InfoTipLib subject="Trésorerie">La trésorerie gère le budget et les services administratifs de l&apos;association.</InfoTipLib>
            </p>
        ),
    },
    {
        title: "Avec un texte avant l'icône (label)",
        code: CODE_LABEL,
        component: (
            <InfoTipLib label="Définition : ministre délégué" subject="Ministre délégué">
                Membre du Gouvernement chargé d&apos;une partie des attributions d&apos;un ministre.
            </InfoTipLib>
        ),
    },
    {
        title: "Contenu libre (définition + source) et bulle ancrée à droite (align=\"end\")",
        code: CODE_RICHE,
        component: (
            <div className="flex justify-end">
                <InfoTipLib subject="Trésorerie" align="end">
                    <span className="block">La trésorerie gère le budget et les services administratifs de l&apos;association.</span>
                    <span className="mt-1 block text-xs text-subtitle-accent">Source : statuts de l&apos;association, art. 15</span>
                </InfoTipLib>
            </div>
        ),
    },
];
