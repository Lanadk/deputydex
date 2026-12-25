"use client";

import React from "react";
import { StepListLib } from "@/app/(ui)/component-library/molecules/step-list/step-list-lib";
import { StepperLib } from "@/app/(ui)/component-library/molecules/stepper/stepper-lib";
import { PanneauSql } from "@/app/(ui)/components/methodologie/calcul/panneau-sql";
import { useEtapeLue } from "@/app/(ui)/components/methodologie/calcul/use-etape-lue";
import { useFichiersSql } from "@/app/(ui)/components/methodologie/calcul/use-fichiers-sql";
import type { EtapeCalcul } from "@/app/(ui)/components/methodologie/explication.types";
import { FigureCalcul } from "@/app/(ui)/components/methodologie/figures/figure-calcul";

/**
 * Sur grand écran : les étapes à gauche, la figure et le SQL à droite, pilotés
 * par l'étape lue. Sur petit écran : une étape à la fois, avec « précédent » et
 * « suivant » à place fixe, pour ne pas faire sauter la page.
 */
export function CalculPasAPas({ etapes }: Readonly<{ etapes: EtapeCalcul[] }>) {
    const { active, setActive, viser, liste } = useEtapeLue();
    const charger = useFichiersSql(etapes);
    const etape = etapes[active] ?? etapes[0]!;
    const etapesLues = etapes.map((e) => ({ title: e.titre, text: e.texte }));

    return (
        <>
            <div className="flex min-w-0 flex-col gap-3 lg:hidden">
                <StepperLib index={active} total={etapes.length} onChange={setActive} />
                <div className="min-h-28">
                    <h3 className="text-lg font-semibold">{etape.titre}</h3>
                    <p className="text-sm">{etape.texte}</p>
                </div>
                <FigureCalcul figure={etape.figure} />
                <PanneauSql code={etape.code} charger={charger} extrait />
            </div>
            <div className="hidden lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-8">
                <StepListLib steps={etapesLues} active={active} onSelect={viser} listRef={liste} className="pb-96" />
                <div>
                    <div className="sticky top-[calc(var(--barre-mobile-hauteur)+5rem)] flex flex-col gap-3">
                        {/* D'une étape à l'autre les cases changent de couleur ; un autre genre de figure apparaît en fondu. */}
                        <div key={etape.figure.type} className="motion-safe:animate-[fadeIn_450ms_ease-out]">
                            <FigureCalcul figure={etape.figure} />
                        </div>
                        <PanneauSql code={etape.code} charger={charger} />
                    </div>
                </div>
            </div>
        </>
    );
}
