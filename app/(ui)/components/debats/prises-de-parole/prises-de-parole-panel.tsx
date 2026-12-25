"use client";

import React, { useState } from "react";
import { ProportionBarLib } from "@/app/(ui)/component-library/molecules/proportion-bar/proportion-bar-lib";
import { TabsLib, tabPanelProps } from "@/app/(ui)/component-library/molecules/tabs/tabs-lib";
import { TableLib } from "@/app/(ui)/component-library/molecules/table/table-lib";
import { segmentsCamps } from "@/app/(ui)/components/debats/prises-de-parole/camps";
import { cleOrateur, colonnesCamps, colonnesOrateurs } from "@/app/(ui)/components/debats/prises-de-parole/colonnes";
import { MESURES_PAROLE, MesureParole } from "@/app/(ui)/components/debats/prises-de-parole/mesures";
import type { PrisesDeParoleDTO } from "@/app/domains/debats/dto/prises-de-parole.dto";

/** Camps détaillés dans la barre ; les suivants sont réunis. */
const CAMPS_AFFICHES = 7;

export type PerimetreParole = { id: string; label: string; stats: PrisesDeParoleDTO };

/** Qui a parlé, et combien : répartition par camp, puis le détail par camp et par orateur. */
export function PrisesDeParolePanel({ perimetres }: Readonly<{ perimetres: PerimetreParole[] }>) {
    const [perimetreId, setPerimetreId] = useState(perimetres[0]?.id ?? "");
    const [mesureId, setMesureId] = useState<MesureParole>("mots");
    const perimetre = perimetres.find((p) => p.id === perimetreId) ?? perimetres[0];
    if (!perimetre) return null;

    const { camps, orateurs, partChronometree } = perimetre.stats;
    const avecTemps = partChronometree !== null;
    const disponibles = (Object.keys(MESURES_PAROLE) as MesureParole[]).filter((m) => m !== "temps" || avecTemps);
    const choisie = disponibles.includes(mesureId) ? mesureId : "mots";
    const mesure = MESURES_PAROLE[choisie];

    return (
        <section className="prises-de-parole" aria-label="Répartition de la parole">
            <div className="prises-de-parole__choix">
                {perimetres.length > 1 && (
                    <TabsLib
                        variant="segmented" idPrefix="perimetre" ariaLabel="Périmètre" activeId={perimetre.id}
                        tabs={perimetres.map(({ id, label }) => ({ id, label }))} onChange={setPerimetreId}
                    />
                )}
                <TabsLib
                    variant="segmented" idPrefix="mesure" ariaLabel="Mesure" activeId={choisie}
                    tabs={disponibles.map((id) => ({ id, label: MESURES_PAROLE[id].label }))}
                    onChange={(id) => setMesureId(id as MesureParole)}
                />
            </div>
            <div {...tabPanelProps("mesure", choisie)}>
                <ProportionBarLib
                    segments={segmentsCamps(camps, mesure.valeur, CAMPS_AFFICHES)}
                    formatValue={mesure.format}
                    ariaLabel={`${mesure.label} par camp`}
                />
            </div>
            {avecTemps && (
                <p className="prises-de-parole__note">
                    Temps de parole estimé à partir de la vidéo de la séance, sur {partChronometree} % des mots.
                </p>
            )}
            <details className="prises-de-parole__detail">
                <summary>Détail par groupe et par orateur</summary>
                <TableLib rows={camps} columns={colonnesCamps(avecTemps)} getRowKeyAction={(c) => c.camp} />
                <TableLib rows={orateurs} columns={colonnesOrateurs(avecTemps)} getRowKeyAction={cleOrateur} striped />
            </details>
        </section>
    );
}
