"use client";

import React, { useSyncExternalStore } from "react";
import { BaseLayout } from "@/app/(ui)/component-library/template/base-layout/base-layout-lib";
import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { AccordionLib } from "@/app/(ui)/component-library/molecules/accordion/accordion-lib";
import { TabsLib, tabPanelProps } from "@/app/(ui)/component-library/molecules/tabs/tabs-lib";
import { METHODOLOGIE_THEMES } from "@/app/(ui)/(views)/methodologie/methodologie.themes";
import { MethodologieFicheContent } from "@/app/(ui)/(views)/methodologie/methodologie-fiche-content";

const ID_PREFIX = "methodologie";
const [PREMIER_THEME] = METHODOLOGIE_THEMES;

function subscribeToHash(onChange: () => void) {
    globalThis.addEventListener("hashchange", onChange);
    return () => globalThis.removeEventListener("hashchange", onChange);
}

const readHash = () => globalThis.location.hash.slice(1);
const readHashOnServer = () => "";

export default function MethodologieClient() {
    // Le thème actif vit dans l'ancre de l'adresse (`/methodologie#presence`) : lien direct possible, et Retour change d'onglet.
    const hash = useSyncExternalStore(subscribeToHash, readHash, readHashOnServer);
    const theme = METHODOLOGIE_THEMES.find((t) => t.id === hash) ?? PREMIER_THEME;

    const changeTheme = (id: string) => {
        globalThis.location.hash = id;
    };

    return (
        <BaseLayout>
            <div className="mb-8 border-b border-main pb-6">
                <PageHeaderLib
                    title="Méthodologie"
                    subtitle="Comment les chiffres et les graphiques sont calculés, qui fait quoi, et pourquoi ces choix. Chaque fiche va du résumé jusqu'au détail technique."
                />
            </div>

            <PageContentLib>
                <div className="flex flex-col gap-6">
                    <TabsLib
                        tabs={METHODOLOGIE_THEMES.map((t) => ({ id: t.id, label: t.title }))}
                        activeId={theme.id}
                        onChange={changeTheme}
                        ariaLabel="Thèmes de la méthodologie"
                        idPrefix={ID_PREFIX}
                    />

                    <section {...tabPanelProps(ID_PREFIX, theme.id)} className="chart-lib">
                        <div className="chart-lib__header">
                            <h2 className="chart-lib__title">{theme.title}</h2>
                            <div className="chart-lib__subtitle">{theme.description}</div>
                        </div>
                        <div className="chart-lib__body">
                            <AccordionLib
                                key={theme.id}
                                items={theme.fiches.map((fiche) => ({
                                    id: `${theme.id}-${fiche.id}`,
                                    title: fiche.title,
                                    hint: fiche.statut === "a-completer" ? "à rédiger" : undefined,
                                    content: <MethodologieFicheContent fiche={fiche} />,
                                }))}
                            />
                        </div>
                    </section>
                </div>
            </PageContentLib>
        </BaseLayout>
    );
}
