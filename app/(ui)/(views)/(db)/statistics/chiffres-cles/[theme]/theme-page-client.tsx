"use client";

import React, { useState } from "react";
import { TOUS } from "@/app/(ui)/components/debats/filtres-options";
import { notFound } from "next/navigation";
import { BaseLayout } from "@/app/(ui)/component-library/template/base-layout/base-layout-lib";
import { AnchorLayout } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-layout";
import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { PageContentLib } from "@/app/(ui)/component-library/template/page-content/page-content-lib";
import { SpanLib } from "@/app/(ui)/component-library/atoms/span/span-lib";
import { SpinnerLib } from "@/app/(ui)/component-library/molecules/spinner/spinner-lib";
import { SectionBlockLoader } from "@/app/(ui)/section-engine/loader";
import { useLegislature } from "@/app/(ui)/providers/legislature-provider";
import { findKeyFigureTheme } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes.registry";
import { sommaireSections } from "@/app/(ui)/section-engine";
import { ThemeFiltres } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/[theme]/theme-filtres";
import { CalloutLib } from "@/app/(ui)/component-library/molecules/callout/callout-lib";

/**
 * Rendu d'UN thème "Chiffres clés". Reçoit `slug` (sérialisable), pas le
 * `KeyFigureTheme` lui-même : celui-ci porte une référence de composant
 * (`icon`) — non sérialisable à travers la frontière server/client — donc le
 * client re-résout le thème depuis le même registre statique plutôt que de
 * le recevoir en props depuis `page.tsx`.
 */
export default function ThemePageClient({ slug }: { slug: string }) {
    const theme = findKeyFigureTheme(slug);
    const { legislature } = useLegislature();
    const [choix, setChoix] = useState<Record<string, string>>({});

    // Défensif — `page.tsx` (server) appelle déjà `notFound()` pour un slug
    // inconnu ; ce garde-fou ne joue que si le registre changeait entre le
    // rendu serveur et l'hydratation.
    if (!theme) notFound();

    // null tant que la législature courante n'est pas chargée : les sections ne
    // sont montées (donc ne lancent leurs requêtes) qu'une fois elle connue.
    const legislatureNumber = legislature?.number ?? null;
    // Un filtre laissé sur « tous » n'est pas transmis.
    const retenus = Object.fromEntries(Object.entries(choix).filter(([, valeur]) => valeur !== TOUS));
    const params = { legislature: legislatureNumber, ...retenus };
    const sectionsReady = legislatureNumber !== null;
    const sectionsSpinner = (
        <div className="flex items-center justify-center h-64">
            <SpinnerLib />
        </div>
    );

    // Avertissements du thème (ex: indicateurs approximatifs), avant les sections.
    const notices = (theme.notices ?? []).map((notice, i) => (
        <CalloutLib key={i} variant={notice.variant} title={notice.title}>
            {notice.paragraphs.map((p, j) => <p key={j} className="m-0">{p}</p>)}
        </CalloutLib>
    ));

    if (theme.sections.length === 0) {
        return (
            <BaseLayout>
                <div className="mb-8 border-b border-main pb-6">
                    <PageHeaderLib title={theme.title} subtitle={theme.teaser} icon={theme.icon} className="mb-0" />
                </div>
                <div className="rounded-xl border border-dashed border-main bg-surface-1 p-8 text-center">
                    <SpanLib className="text-subtitle-accent">
                        Ce chiffre clé n&apos;est pas encore disponible — reviens bientôt.
                    </SpanLib>
                </div>
            </BaseLayout>
        );
    }

    // Nav ancre sticky sur le côté dès qu'il y a plusieurs sections ou sous-thèmes
    // (même template que la fiche groupe/député, voir AnchorLayout) : à une seule
    // entrée, elle n'apporterait rien.
    const sommaire = sommaireSections(theme.sections);
    if (sommaire.length > 1 || sommaire[0]?.children?.length) {
        return (
            <AnchorLayout
                header={
                    <div className="mb-2">
                        <PageHeaderLib title={theme.title} subtitle={theme.teaser} icon={theme.icon} className="mb-0" />
                    </div>
                }
                sections={sommaire}
                mobileMenu
            >
                <PageContentLib className="theme-chiffres">
                    {notices}
                    {theme.filtres && <ThemeFiltres filtres={theme.filtres} choix={choix} onChange={setChoix} />}
                    {sectionsReady ? theme.sections.map((section) => (
                        <SectionBlockLoader key={section.id} section={section} params={params} hideHeader={theme.sections.length === 1} />
                    )) : sectionsSpinner}
                </PageContentLib>
            </AnchorLayout>
        );
    }

    return (
        <BaseLayout>
            <div className="mb-8 border-b border-main pb-6">
                <PageHeaderLib title={theme.title} subtitle={theme.teaser} icon={theme.icon} className="mb-0" />
            </div>

            <PageContentLib className="theme-chiffres">
                {notices}
                {theme.filtres && <ThemeFiltres filtres={theme.filtres} choix={choix} onChange={setChoix} />}
                {sectionsReady ? theme.sections.map((section) => (
                    <SectionBlockLoader
                        key={section.id}
                        section={section}
                        params={params}
                        // Une seule section = son en-tête (icône/titre/description) ne
                        // ferait que répéter le PageHeaderLib juste au-dessus.
                        hideHeader
                    />
                )) : sectionsSpinner}
            </PageContentLib>
        </BaseLayout>
    );
}
