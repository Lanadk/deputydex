"use client";

import React, { useState } from "react";
import { BaseLayout } from "@/app/(ui)/component-library/template/base-layout/base-layout-lib";
import { ApercuGraphique } from "@/app/(ui)/(views)/methodologie/apercu-graphique";
import { Preuves } from "@/app/(ui)/(views)/methodologie/bibliotheque/preuves";
import { RayonTheme } from "@/app/(ui)/(views)/methodologie/bibliotheque/rayon-theme";
import { rayons } from "@/app/(ui)/(views)/methodologie/bibliotheque/rayons";
import { Recherche } from "@/app/(ui)/(views)/methodologie/bibliotheque/recherche";
import { Verifier } from "@/app/(ui)/(views)/methodologie/bibliotheque/verifier";
import { METHODOLOGIE_THEMES } from "@/app/(ui)/components/methodologie/methodologie.themes";

export default function MethodologieClient() {
    const [recherche, setRecherche] = useState("");
    const [survole, setSurvole] = useState("");
    const liste = rayons(recherche);
    const visibles = liste.flatMap((r) => r.graphiques);
    const apercu = visibles.find((g) => g.id === survole) ?? visibles[0];
    const couleurApercu = METHODOLOGIE_THEMES.find((t) => t.id === apercu?.theme)?.couleur ?? "--chart-1";

    return (
        <BaseLayout>
            <div className="mx-auto flex max-w-6xl flex-col gap-14 pb-16">
                <header className="flex flex-col gap-3 pt-2">
                    <p className="text-xs font-semibold uppercase tracking-widest text-subtitle-accent">Bibliothèque</p>
                    <h1 className="text-3xl font-bold sm:text-4xl">Méthodologie</h1>
                    <p className="max-w-2xl text-base leading-relaxed text-subtitle-accent">
                        D&apos;où vient chaque chiffre du site, comment il est calculé et ce qu&apos;il ne dit pas. À vérifier par vous-même.
                    </p>
                </header>

                <Preuves />
                <Recherche valeur={recherche} onChange={setRecherche} themes={liste.map((r) => r.theme)} />

                {liste.length === 0 && <p className="text-subtitle-accent">Aucune méthodologie ne correspond à « {recherche} ».</p>}

                <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-12">
                    <div className="flex flex-col gap-16">
                        {liste.map((rayon) => <RayonTheme key={rayon.theme.id} rayon={rayon} apercu={apercu?.id} recherche={recherche.trim() !== ""} onSurvol={setSurvole} />)}
                    </div>

                    {apercu && (
                        <div className="hidden lg:block">
                            <div className="sticky top-6 max-h-[calc(100vh-3rem)] overflow-y-auto">
                                <ApercuGraphique graphique={apercu} couleur={couleurApercu} />
                            </div>
                        </div>
                    )}
                </div>

                <Verifier />
            </div>
        </BaseLayout>
    );
}
