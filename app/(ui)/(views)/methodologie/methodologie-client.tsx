"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { BaseLayout } from "@/app/(ui)/component-library/template/base-layout/base-layout-lib";
import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { AccordionLib } from "@/app/(ui)/component-library/molecules/accordion/accordion-lib";
import { METHODOLOGIE_QUESTIONS, METHODOLOGIE_THEMES } from "@/app/(ui)/(views)/methodologie/methodologie.themes";
import { MethodologieFicheContent } from "@/app/(ui)/(views)/methodologie/methodologie-fiche-content";
import { Parcours } from "@/app/(ui)/(views)/methodologie/parcours";
import { CoinAudit } from "@/app/(ui)/(views)/methodologie/coin-audit";
import { CalculDepute } from "@/app/(ui)/(views)/methodologie/calculs/calcul-depute";
import { JourneePresence } from "@/app/(ui)/(views)/methodologie/ateliers/journee-presence";
import { ScoreSurCent } from "@/app/(ui)/(views)/methodologie/ateliers/score-sur-cent";
import { SeuilRetenue } from "@/app/(ui)/(views)/methodologie/ateliers/seuil-retenue";
import type { MethodologieThemeId } from "@/app/(ui)/(views)/methodologie/methodologie.types";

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
                    <nav aria-labelledby="methodologie-sujets" className="flex flex-col gap-3">
                        <h2 id="methodologie-sujets" className="text-lg font-semibold">Que voulez-vous comprendre ?</h2>
                        <ul className="grid gap-3 sm:grid-cols-3">
                            {METHODOLOGIE_THEMES.map((t) => (
                                <li key={t.id}>
                                    <a
                                        href={`#${t.id}`}
                                        aria-current={t.id === theme.id ? "true" : undefined}
                                        className={`flex h-full flex-col gap-1 rounded-lg border-2 p-4 ${t.id === theme.id ? "border-accent bg-surface-1" : "border-main bg-surface-2 hover:bg-surface-3"}`}
                                    >
                                        <span className="text-base font-bold">{t.title}</span>
                                        <span className="text-sm text-subtitle-accent">
                                            {METHODOLOGIE_QUESTIONS.find((q) => q.themeId === t.id)?.question}
                                        </span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <h2 className="sr-only">{theme.title}</h2>
                    <Parcours
                        key={theme.id}
                        theme={theme}
                        questions={METHODOLOGIE_QUESTIONS.filter((q) => q.themeId === theme.id)}
                        atelier={atelier}
                        calcul={<CalculDepute themeId={theme.id} uid={uid} onChoisir={setUid} />}
                    />

                    <Bloc id="methodologie-fiches" titre="Pour aller plus loin : toutes les règles">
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

                    <CoinAudit />
                </div>
            </PageContentLib>
        </BaseLayout>
    );
}
