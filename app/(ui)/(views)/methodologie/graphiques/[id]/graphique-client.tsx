"use client";

import React from "react";
import { BaseLayout } from "@/app/(ui)/component-library/template/base-layout/base-layout-lib";
import { METHODOLOGIE_THEMES } from "@/app/(ui)/components/methodologie/methodologie.themes";
import { ReglesGraphique } from "@/app/(ui)/components/methodologie/regles-graphique";
import { trouverGraphique } from "@/app/(ui)/components/methodologie/explications";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { datasetsGateway } from "@/app/(ui)/gateways/datasets/datasets.gateway";
import { avecMesures, valeursDe } from "@/app/(ui)/components/methodologie/mesures";
import { AnchorSpacer } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-spacer";
import { PartieGraphique } from "@/app/(ui)/(views)/methodologie/graphiques/[id]/parties/partie-graphique";
import { PartieCalcul } from "@/app/(ui)/(views)/methodologie/graphiques/[id]/parties/partie-calcul";
import { PartieChoix } from "@/app/(ui)/(views)/methodologie/graphiques/[id]/parties/partie-choix";
import { PartieLimites } from "@/app/(ui)/(views)/methodologie/graphiques/[id]/parties/partie-limites";
import { Partie } from "@/app/(ui)/(views)/methodologie/graphiques/[id]/parties/partie";
import { NavigationGraphique, PARTIES } from "@/app/(ui)/(views)/methodologie/graphiques/[id]/navigation-graphique";

export default function GraphiqueClient({ id }: Readonly<{ id: string }>) {
    const explication = trouverGraphique(id);
    const { data: mesures, error, retry } = useAsyncData(() => datasetsGateway.getMesuresMethodologie(), "mesures-methodologie");
    if (!explication) return null;
    // Sans les mesures (chargement ou échec), les phrases qui en citent sont absentes.
    const graphique = avecMesures(explication, mesures ? valeursDe(mesures) : {});

    return (
        <BaseLayout>
            <article className="mx-auto flex max-w-6xl flex-col gap-10">
                <NavigationGraphique titre={graphique.titre} />

                <header className="flex flex-col gap-4">
                    <p className="text-xs font-semibold uppercase tracking-widest text-subtitle-accent">{METHODOLOGIE_THEMES.find((t) => t.id === graphique.theme)?.title}</p>
                    <h1 className="max-w-3xl text-2xl font-bold leading-tight sm:text-4xl">{graphique.montre}</h1>
                    <p className="text-sm text-subtitle-accent">
                        Données ouvertes de l&apos;Assemblée nationale · Calcul public{graphique.validation && ` · ${graphique.validation}`}
                    </p>
                </header>

                {error && <ErrorStateLib message="Les chiffres cités dans cette page n'ont pas pu être chargés." onRetry={retry} />}

                <PartieGraphique graphique={graphique} />
                <PartieCalcul graphique={graphique} />
                <Partie rang={2} titre="Les règles appliquées">
                    <ReglesGraphique regles={graphique.regles} />
                </Partie>
                <PartieChoix choix={graphique.choix} />
                <PartieLimites limites={graphique.limites} />

                <AnchorSpacer sections={PARTIES} />
            </article>
        </BaseLayout>
    );
}
