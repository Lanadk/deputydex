"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SelectLib } from "@/app/(ui)/component-library/molecules/select/select-lib";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { scrutinsGateway } from "@/app/(ui)/gateways/scrutins/scrutins.gateway";
import { useLegislature } from "@/app/(ui)/providers/legislature-provider";
import { SectionBlockLoader } from "@/app/(ui)/section-engine/loader";
import type { GraphiqueId } from "@/app/(ui)/components/methodologie/explication.types";
import { sectionDuGraphique, SOURCES, type Sujet } from "@/app/(ui)/(views)/methodologie/graphiques/[id]/sources-graphiques";

type Option = { value: string; label: string };

const CHOIX: Record<Exclude<Sujet, "legislature">, { libelle: string; charger: (legislature: number) => Promise<Option[]> }> = {
    depute: {
        libelle: "Voir avec un autre député",
        charger: async (legislature) => (await deputesGateway.getDeputesList(legislature))
            .map((d) => ({ value: d.uid, label: `${d.nom ?? ""} ${d.prenom ?? ""}${d.groupeCode ? ` (${d.groupeCode})` : ""}`.trim() }))
            .sort((x, y) => x.label.localeCompare(y.label, "fr")),
    },
    scrutin: {
        libelle: "Voir avec un autre des derniers scrutins",
        charger: async (legislature) => (await scrutinsGateway.getScrutinsList(legislature, {})).items
            .map((s) => ({ value: s.uid, label: `n° ${s.numero ?? "?"} · ${s.titre ?? "Sans titre"}` })),
    },
};

function Chargement() {
    return <p className="text-sm text-subtitle-accent">Chargement du graphique…</p>;
}

export function FigureGraphique({ id }: Readonly<{ id: GraphiqueId }>) {
    const { legislature } = useLegislature();
    const numero = legislature?.number ?? null;
    const { sujet } = SOURCES[id];
    const choix = sujet === "legislature" ? null : CHOIX[sujet];
    const liste = useAsyncData(numero === null || !choix ? null : () => choix.charger(numero), `methodologie-${sujet}|${numero}`);
    const [choisi, setChoisi] = useState("");
    // D'où vient le lecteur : la page montre le graphique qu'il consultait.
    const recherche = useSearchParams();
    const demande = recherche?.get(sujet) ?? null;
    const groupe = recherche?.get("groupe") ?? undefined;
    const section = useMemo(() => sectionDuGraphique(id), [id]);

    if (liste.error) return <ErrorStateLib message="La liste de choix n'a pas pu être chargée." onRetry={liste.retry} />;
    if (numero === null || !section) return <Chargement />;
    if (!choix) return <SectionBlockLoader key={`${id}|${numero}|${groupe}`} section={section} params={{ legislature: numero, groupe }} hideHeader />;

    if (!liste.data) return <Chargement />;
    // La liste des scrutins ne contient que les derniers : celui qu'on consultait peut ne pas y être.
    const options = demande && !liste.data.some((o) => o.value === demande)
        ? [{ value: demande, label: sujet === "scrutin" ? "Le scrutin consulté" : "Le député consulté" }, ...liste.data]
        : liste.data;
    // Sans choix du lecteur : le premier de la liste, pour montrer un graphique d'emblée.
    const uid = [choisi, demande].find((v) => options.some((o) => o.value === v)) ?? options[0]?.value;
    if (!uid) return null;

    return (
        <div className="flex min-w-0 flex-col gap-3">
            <SelectLib label={`${choix.libelle} (${numero}ᵉ législature)`} options={options} value={uid} onChange={setChoisi} className="max-w-md" />
            <SectionBlockLoader key={`${id}|${uid}|${numero}`} section={section} params={{ uid, legislature: numero, scrutin: null }} hideHeader />
        </div>
    );
}
