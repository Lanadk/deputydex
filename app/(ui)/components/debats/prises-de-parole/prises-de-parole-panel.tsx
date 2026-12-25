"use client";

import React, { useState } from "react";
import { ProportionBarLib } from "@/app/(ui)/component-library/molecules/proportion-bar/proportion-bar-lib";
import { TabsLib, tabPanelProps } from "@/app/(ui)/component-library/molecules/tabs/tabs-lib";
import { segmentsCamps } from "@/app/(ui)/components/debats/prises-de-parole/camps";
import { MESURES_PAROLE, MesureParole } from "@/app/(ui)/components/debats/prises-de-parole/mesures";
import { SelectionParoleChiffres } from "@/app/(ui)/components/debats/prises-de-parole/selection-parole-chiffres";
import type { PrisesDeParoleDTO } from "@/app/domains/debats/dto/prises-de-parole.dto";
import type { SelectionParole } from "@/app/domains/debats/prises-de-parole-selection";

/** Camps détaillés dans la barre ; les suivants sont réunis. */
const CAMPS_AFFICHES = 7;

const AUCUNE: SelectionParole = { camp: null, orateur: null };

export type PerimetreParole = { id: string; label: string; stats: PrisesDeParoleDTO };

/** Qui a parlé, et combien : la répartition par camp, ou les chiffres du groupe et de l'orateur filtrés. */
export function PrisesDeParolePanel({ perimetres, selection = AUCUNE }: Readonly<{
    perimetres: PerimetreParole[];
    selection?: SelectionParole;
}>) {
    const [perimetreId, setPerimetreId] = useState(perimetres[0]?.id ?? "");
    const [mesureId, setMesureId] = useState<MesureParole>("prisesDeParole");
    const perimetre = perimetres.find((p) => p.id === perimetreId) ?? perimetres[0];
    if (!perimetre) return null;

    const filtree = selection.camp !== null || selection.orateur !== null;
    const mesure = MESURES_PAROLE[mesureId];

    return (
        <section className="prises-de-parole" aria-label="Répartition de la parole">
            <div className="prises-de-parole__choix">
                {perimetres.length > 1 && (
                    <TabsLib
                        variant="segmented" idPrefix="perimetre" ariaLabel="Périmètre" activeId={perimetre.id}
                        tabs={perimetres.map(({ id, label }) => ({ id, label }))} onChange={setPerimetreId}
                    />
                )}
                {!filtree && (
                    <TabsLib
                        variant="segmented" idPrefix="mesure" ariaLabel="Mesure" activeId={mesureId}
                        tabs={Object.entries(MESURES_PAROLE).map(([id, { label }]) => ({ id, label }))}
                        onChange={(id) => setMesureId(id as MesureParole)}
                    />
                )}
            </div>
            {filtree
                ? <SelectionParoleChiffres stats={perimetre.stats} selection={selection} />
                : (
                    <div {...tabPanelProps("mesure", mesureId)}>
                        <ProportionBarLib
                            segments={segmentsCamps(perimetre.stats.camps, mesure.valeur, CAMPS_AFFICHES)}
                            formatValue={(n) => n.toLocaleString("fr-FR")}
                            ariaLabel={`${mesure.label} par camp`}
                        />
                    </div>
                )}
        </section>
    );
}
