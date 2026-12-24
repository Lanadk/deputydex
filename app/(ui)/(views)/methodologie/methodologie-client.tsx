"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { BaseLayout } from "@/app/(ui)/component-library/template/base-layout/base-layout-lib";
import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { AccordionLib } from "@/app/(ui)/component-library/molecules/accordion/accordion-lib";
import { TabsLib, tabPanelProps } from "@/app/(ui)/component-library/molecules/tabs/tabs-lib";
import { METHODOLOGIE_QUESTIONS, METHODOLOGIE_THEMES } from "@/app/(ui)/(views)/methodologie/methodologie.themes";
import { MethodologieFicheContent } from "@/app/(ui)/(views)/methodologie/methodologie-fiche-content";
import { PhrasesPresse } from "@/app/(ui)/(views)/methodologie/phrases-presse";
import { CoinAudit } from "@/app/(ui)/(views)/methodologie/coin-audit";
import { CalculDepute } from "@/app/(ui)/(views)/methodologie/calculs/calcul-depute";
import { JourneePresence } from "@/app/(ui)/(views)/methodologie/ateliers/journee-presence";
import { ScoreSurCent } from "@/app/(ui)/(views)/methodologie/ateliers/score-sur-cent";
import { SeuilRetenue } from "@/app/(ui)/(views)/methodologie/ateliers/seuil-retenue";
import type { MethodologieThemeId } from "@/app/(ui)/(views)/methodologie/methodologie.types";

const ID_PREFIX = "methodologie";
const [PREMIER_THEME] = METHODOLOGIE_THEMES;

const ATELIERS: Record<MethodologieThemeId, { titre: string; contenu: React.ReactNode }> = {
    presence: { titre: "Présent ou absent ? Composez une journée", contenu: <JourneePresence /> },
    score: { titre: "Un score est un rang", contenu: <ScoreSurCent /> },
    remuneration: { titre: "Combien de votes faut-il ?", contenu: <SeuilRetenue /> },
};

function subscribeToHash(onChange: () => void) {
    globalThis.addEventListener("hashchange", onChange);
    return () => globalThis.removeEventListener("hashchange", onChange);
}

const readHash = () => globalThis.location.hash.slice(1);
const readHashOnServer = () => "";

const allerA = (ancre: string) => {
    globalThis.location.hash = ancre;
};

function Bloc({ id, titre, sousTitre, children }: Readonly<{ id?: string; titre: string; sousTitre?: string; children: React.ReactNode }>) {
    return (
        <section id={id} className="chart-lib scroll-mt-20">
            <div className="chart-lib__header">
                <h3 className="chart-lib__title">{titre}</h3>
                {sousTitre && <div className="chart-lib__subtitle">{sousTitre}</div>}
            </div>
            <div className="chart-lib__body">{children}</div>
        </section>
    );
}

export default function MethodologieClient() {
    // Le thème et la fiche ouverte vivent dans l'ancre (`/methodologie#presence/le-taux`) : lien direct possible.
    const hash = useSyncExternalStore(subscribeToHash, readHash, readHashOnServer);
    const [themeId, ficheId] = hash.split("/");
    const theme = METHODOLOGIE_THEMES.find((t) => t.id === themeId) ?? PREMIER_THEME;
    const atelier = ATELIERS[theme.id];
    const [uid, setUid] = useState("");

    useEffect(() => {
        if (ficheId) document.getElementById("methodologie-fiches")?.scrollIntoView?.({ block: "start" });
    }, [themeId, ficheId]);

    return (
        <BaseLayout>
            <div className="mb-8 border-b border-main pb-6">
                <PageHeaderLib
                    title="Méthodologie"
                    subtitle="D'où viennent les chiffres, comment ils sont calculés et ce qu'ils ne disent pas. Pour comprendre en une minute, ou vérifier ligne par ligne."
                />
            </div>

            <PageContentLib>
                <div className="flex flex-col gap-8">
                    <nav aria-labelledby="methodologie-questions" className="flex flex-col gap-3">
                        <h2 id="methodologie-questions" className="text-lg font-semibold">Vous vous demandez…</h2>
                        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                            {METHODOLOGIE_QUESTIONS.map((q) => (
                                <li key={q.ficheId}>
                                    <a
                                        href={`#${q.themeId}/${q.ficheId}`}
                                        className="flex h-full items-center rounded-lg border border-main bg-surface-2 p-4 text-sm font-medium hover:bg-surface-3"
                                    >
                                        {q.question}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <div className="flex flex-col gap-6">
                        <TabsLib
                            tabs={METHODOLOGIE_THEMES.map((t) => ({ id: t.id, label: t.title }))}
                            activeId={theme.id}
                            onChange={allerA}
                            ariaLabel="Thèmes de la méthodologie"
                            idPrefix={ID_PREFIX}
                        />

                        <div {...tabPanelProps(ID_PREFIX, theme.id)} className="flex flex-col gap-6">
                            <h2 className="sr-only">{theme.title}</h2>
                            <p className="text-lg leading-relaxed">{theme.enBref}</p>

                            <Bloc titre={atelier.titre}>{atelier.contenu}</Bloc>

                            <Bloc titre="Refaites le calcul" sousTitre="Avec les vrais chiffres d'un député, et une phrase datée à reprendre.">
                                <CalculDepute themeId={theme.id} uid={uid} onChoisir={setUid} />
                            </Bloc>

                            <Bloc titre="Ce qu'on peut écrire" sousTitre="Les raccourcis qui trompent, et leur version juste.">
                                <PhrasesPresse phrases={theme.phrases} />
                            </Bloc>

                            <Bloc id="methodologie-fiches" titre="Les règles en détail">
                                <AccordionLib
                                    key={`${theme.id}/${ficheId ?? ""}`}
                                    defaultOpenIds={ficheId ? [ficheId] : []}
                                    items={theme.fiches.map((fiche) => ({
                                        id: fiche.id,
                                        title: fiche.title,
                                        content: <MethodologieFicheContent fiche={fiche} />,
                                    }))}
                                />
                            </Bloc>
                        </div>
                    </div>

                    <CoinAudit />
                </div>
            </PageContentLib>
        </BaseLayout>
    );
}
