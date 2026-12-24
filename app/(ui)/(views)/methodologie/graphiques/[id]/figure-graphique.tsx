"use client";

import React, { useMemo, useState } from "react";
import { SelectLib } from "@/app/(ui)/component-library/molecules/select/select-lib";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { useLegislature } from "@/app/(ui)/providers/legislature-provider";
import { SectionBlockLoader } from "@/app/(ui)/section-engine/loader";
import type { PageSection } from "@/app/(ui)/section-engine";
import type { GraphiqueId } from "@/app/(ui)/components/methodologie/explication.types";
import { DEPUTE_PRESENCE_SYNTHESE_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/presence-synthese.sections";
import { DEPUTE_PRESENCE_MOIS_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/presence-mois.sections";
import { DEPUTE_PRESENCE_SOURCES_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/presence-sources.sections";
import { DEPUTE_PARTICIPATION_SECTION } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/participation.sections";

const SECTIONS = [DEPUTE_PRESENCE_SYNTHESE_SECTION, DEPUTE_PRESENCE_MOIS_SECTION, DEPUTE_PRESENCE_SOURCES_SECTION, DEPUTE_PARTICIPATION_SECTION];

/** La section de la fiche député réduite au seul graphique expliqué : même rendu, mêmes données. */
export function sectionDuGraphique(id: GraphiqueId): PageSection | null {
    for (const section of SECTIONS) {
        const bloc = section.blocks.find((b) => b.comprendre === id);
        if (bloc) return { ...section, cols: 1, mobileCols: 1, lazy: false, blocks: [{ ...bloc, comprendre: undefined, colSpan: 1 }] };
    }
    return null;
}

export function FigureGraphique({ id }: Readonly<{ id: GraphiqueId }>) {
    const { legislature } = useLegislature();
    const numero = legislature?.number ?? null;
    const liste = useAsyncData(numero === null ? null : () => deputesGateway.getDeputesList(numero), `methodologie-deputes|${numero}`);
    const [choisi, setChoisi] = useState("");
    const section = useMemo(() => sectionDuGraphique(id), [id]);

    if (liste.error) return <ErrorStateLib message="La liste des députés n'a pas pu être chargée." onRetry={liste.retry} />;
    if (numero === null || !liste.data || !section) return <p className="text-sm text-subtitle-accent">Chargement du graphique…</p>;

    const options = liste.data
        .map((d) => ({ value: d.uid, label: `${d.nom ?? ""} ${d.prenom ?? ""}${d.groupeCode ? ` (${d.groupeCode})` : ""}`.trim() }))
        .sort((x, y) => x.label.localeCompare(y.label, "fr"));
    // Sans choix du lecteur : le premier par ordre alphabétique, pour montrer un graphique d'emblée.
    const uid = options.some((o) => o.value === choisi) ? choisi : options[0]?.value;
    if (!uid) return null;

    return (
        <div className="flex flex-col gap-3">
            <SelectLib
                label={`Voir avec un autre député (${numero}ᵉ législature)`}
                options={options}
                value={uid}
                onChange={setChoisi}
                className="max-w-md"
            />
            <SectionBlockLoader key={`${uid}|${numero}`} section={section} params={{ uid, legislature: numero }} hideHeader />
        </div>
    );
}
