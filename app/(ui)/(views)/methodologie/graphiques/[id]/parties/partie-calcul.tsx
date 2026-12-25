import React from "react";
import { AccordionLib } from "@/app/(ui)/component-library/molecules/accordion/accordion-lib";
import { FormulaLib } from "@/app/(ui)/component-library/molecules/formula/formula-lib";
import { CalculPasAPas } from "@/app/(ui)/components/methodologie/calcul/calcul-pas-a-pas";
import type { ExplicationGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { Partie } from "@/app/(ui)/(views)/methodologie/graphiques/[id]/parties/partie";

export function PartieCalcul({ graphique }: Readonly<{ graphique: ExplicationGraphique }>) {
    return (
        <Partie rang={1} titre="Le calcul, et le code qui le fait">
            <CalculPasAPas etapes={graphique.etapes} />
            {graphique.formules.length > 0 && (
                <AccordionLib
                    items={[{
                        id: "formules",
                        title: "Pour vérifier : les formules exactes",
                        content: (
                            <div className="flex flex-col gap-4 pt-1">
                                {graphique.formules.map((formule) => <FormulaLib key={formule.label} {...formule} />)}
                            </div>
                        ),
                    }]}
                />
            )}
        </Partie>
    );
}
