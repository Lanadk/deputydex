"use client";

import React, { Suspense } from "react";
import { BaseLayout } from "@/app/(ui)/component-library/template/base-layout/base-layout-lib";
import { FormulaLib } from "@/app/(ui)/component-library/molecules/formula/formula-lib";
import { AccordionLib } from "@/app/(ui)/component-library/molecules/accordion/accordion-lib";
import { CalculPasAPas } from "@/app/(ui)/components/methodologie/calcul-pas-a-pas";
import { METHODOLOGIE_THEMES } from "@/app/(ui)/components/methodologie/methodologie.themes";
import { ReglesGraphique } from "@/app/(ui)/components/methodologie/regles-graphique";
import { trouverGraphique } from "@/app/(ui)/components/methodologie/explications";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { datasetsGateway } from "@/app/(ui)/gateways/datasets/datasets.gateway";
import { avecMesures, valeursDe } from "@/app/(ui)/components/methodologie/mesures";
import { AnchorSpacer } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-spacer";
import { NavigationGraphique, PARTIES } from "@/app/(ui)/(views)/methodologie/graphiques/[id]/navigation-graphique";
import { FigureGraphique } from "@/app/(ui)/(views)/methodologie/graphiques/[id]/figure-graphique";

function Partie({ rang, titre, children }: Readonly<{ rang: number; titre?: string; children: React.ReactNode }>) {
    const partie = PARTIES[rang]!;
    return (
        <section id={partie.id} aria-labelledby={`${partie.id}-titre`} className="flex scroll-mt-44 flex-col lg:scroll-mt-20 gap-4 border-t border-main pt-8">
            <h2 id={`${partie.id}-titre`} className="text-2xl font-bold">
                <span aria-hidden="true" className="mr-3 text-subtitle-accent">{rang + 1}.</span>
                {titre ?? partie.titre}
            </h2>
            {children}
        </section>
    );
}

export default function GraphiqueClient({ id }: Readonly<{ id: string }>) {
    const explication = trouverGraphique(id);
    const { data: mesures, error, retry } = useAsyncData(() => datasetsGateway.getMesuresMethodologie(), "mesures-methodologie");
    if (!explication) return null;
    // Sans les mesures (chargement ou échec), les phrases qui en citent sont absentes.
    const graphique = avecMesures(explication, mesures ? valeursDe(mesures) : {});

    return (
        <BaseLayout>
            <article className="mx-auto flex max-w-6xl flex-col gap-10">
                <NavigationGraphique titre={graphique.titre} theme={graphique.theme} />

                <header className="flex flex-col gap-4">
                    <p className="text-xs font-semibold uppercase tracking-widest text-subtitle-accent">{METHODOLOGIE_THEMES.find((t) => t.id === graphique.theme)?.title}</p>
                    <h1 className="max-w-3xl text-2xl font-bold leading-tight sm:text-4xl">{graphique.montre}</h1>
                    <p className="text-sm text-subtitle-accent">
                        Données ouvertes de l&apos;Assemblée nationale · Calcul public{graphique.validation && ` · ${graphique.validation}`}
                    </p>
                </header>

                {error && <ErrorStateLib message="Les chiffres cités dans cette page n'ont pas pu être chargés." onRetry={retry} />}

                <Partie rang={0}>
                    <Suspense fallback={null}>
                        <FigureGraphique id={graphique.id} />
                    </Suspense>
                    <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                        {graphique.elements.map((e) => (
                            <div key={e.nom} className="border-l-2 border-accent pl-3">
                                <dt className="font-semibold">{e.nom}</dt>
                                <dd className="text-subtitle-accent">{e.definition}</dd>
                            </div>
                        ))}
                    </dl>
                </Partie>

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

                <Partie rang={2} titre="Les règles appliquées">
                    <ReglesGraphique regles={graphique.regles} />
                </Partie>

                <Partie rang={3} titre="Pourquoi ces choix">
                    <ul className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {graphique.choix.map((choix) => (
                            <li key={choix.question} className="rounded-lg border border-main bg-surface-2">
                                <details className="group p-4">
                                    <summary className="flex cursor-pointer list-none flex-col gap-2">
                                        {choix.cle && (
                                            <span className="flex flex-col">
                                                <span className="text-3xl font-bold text-accent">{choix.cle.valeur}</span>
                                                <span className="text-xs text-subtitle-accent">{choix.cle.legende}</span>
                                            </span>
                                        )}
                                        <span className="text-sm font-semibold">{choix.question}</span>
                                        <span aria-hidden="true" className="text-xs text-accent group-open:hidden">Lire la réponse +</span>
                                    </summary>
                                    <p className="mt-2 text-sm">{choix.reponse}</p>
                                </details>
                            </li>
                        ))}
                    </ul>
                </Partie>

                <Partie rang={4} titre="Ce que le graphique ne dit pas">
                    <ul className="grid gap-4 sm:grid-cols-3">
                        {graphique.limites.map((limite) => (
                            <li key={limite} className="rounded-lg border-t-4 border-accent bg-surface-2 p-4 text-sm">{limite}</li>
                        ))}
                    </ul>
                </Partie>

                <AnchorSpacer sections={PARTIES} />
            </article>
        </BaseLayout>
    );
}
