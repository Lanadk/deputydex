"use client";

import React from "react";
import {usePathname} from "next/navigation";
import {DevPerfProfiler} from "@/app/(ui)/_shared/dev-perf/dev-perf-profiler";
import {FormulaLib} from "@/app/(ui)/component-library/molecules/formula/formula-lib";
import {AccordionLib} from "@/app/(ui)/component-library/molecules/accordion/accordion-lib";
import {ComingSoonLib} from "@/app/(ui)/component-library/molecules/coming-soon/coming-soon-lib";
import {LienComprendre, LienMethodologie} from "@/app/(ui)/components/methodologie/lien-comprendre";
import {cleDuBloc, liaisonDe, requeteDuSujet} from "@/app/(ui)/components/methodologie/liaison";
import type {SectionBlock} from "@/app/(ui)/section-engine/core/section-block.types";

type BlockFrameProps = {
    block: SectionBlock;
    /** Le rendu du bloc ; `null` pour un bloc sans contenu propre (`formulas`). */
    children: React.ReactNode | null;
    /** Colonnes de la grille sous 640 px : avec 2, un bloc de `colSpan` ≥ 2 (ou sans) occupe la ligne entière. */
    mobileCols?: 1 | 2;
    /** Ancre du sommaire, quand le bloc est un sous-thème. */
    anchorId?: string;
};

/**
 * Cellule de grille d'un bloc, commune à tous les types : colonnes et rangées
 * occupées, formules de calcul sous le bloc, mention « bientôt ».
 */
export function BlockFrame({block, children, mobileCols = 1, anchorId}: BlockFrameProps) {
    const pleineLargeurMobile = mobileCols === 2 && block.colSpan !== 1 ? "col-span-2" : "";
    const colSpanClass = [
        pleineLargeurMobile,
        block.colSpan === 2 ? "sm:col-span-2" :
            block.colSpan === 3 ? "sm:col-span-2 xl:col-span-3" :
                block.colSpan === 4 ? "sm:col-span-2 xl:col-span-4" :
                    "",
        block.rowSpan === 2 ? "xl:row-span-2" : "",
    ].filter(Boolean).join(" ");

    // Formules sous le bloc, DANS sa cellule de grille : en deux colonnes,
    // chacune reste sous son propre graphique. Fermés, les accordéons ont
    // tous la même hauteur (un en-tête), les deux colonnes restent alignées.
    const formulas = block.formulas ?? [];

    // Le lien posé sur le bloc, sinon celui que la liste des méthodologies donne à cet emplacement.
    const chemin = usePathname();
    const cle = cleDuBloc(chemin, profiledBlockId(block));
    const requete = requeteDuSujet(chemin);
    const lien = block.comprendre
        ? <LienComprendre id={block.comprendre} requete={requete} />
        : cle && liaisonDe(cle) ? <LienMethodologie cle={cle} requete={requete} /> : null;

    const contenu = (
        <>
            {/* Outil de perf (dev seulement) : temps de rendu React de chaque bloc. Sans l'outil, rendu direct. */}
            {children !== null && <DevPerfProfiler type={profiledBlockType(block)} id={profiledBlockId(block)}>{children}</DevPerfProfiler>}
            {lien && <div className="absolute right-3 top-3 z-10">{lien}</div>}
            {formulas.length > 0 && (
                <AccordionLib
                    items={formulas.map(({ label, ...formula }, i) => ({
                        id: String(i),
                        title: label ? `Calcul : ${label}` : "Méthode de calcul",
                        content: <FormulaLib {...formula} framed={false} />,
                    }))}
                />
            )}
        </>
    );
    const empile = formulas.length > 0 ? "flex flex-col gap-2" : "";
    const ancrage = lien ? "relative" : "";

    // Bloc à venir : le même contenu, flouté sous la mention, dans la même cellule de grille.
    if (block.bientot) {
        return (
            <div id={anchorId} className={colSpanClass}>
                <ComingSoonLib label={typeof block.bientot === "string" ? block.bientot : undefined}>
                    <div className={[ancrage, empile].filter(Boolean).join(" ")}>{contenu}</div>
                </ComingSoonLib>
            </div>
        );
    }

    return <div id={anchorId} className={[anchorId && "scroll-mt-[var(--sticky-offset,2rem)]", colSpanClass, ancrage, empile].filter(Boolean).join(" ")}>{contenu}</div>;
}

/** Type de bloc pour l'outil de perf, précisé pour un graphique (« chart:bar »). */
function profiledBlockType(block: SectionBlock): string {
    return block.type === "chart" ? `chart:${block.config.displayType}` : block.type;
}

/** Identifiant du bloc dans la config de la page (un paragraphe statique n'en a pas). */
function profiledBlockId(block: SectionBlock): string {
    switch (block.type) {
        case "table":
            return block.id;
        case "paragraph":
            return "dataId" in block ? block.dataId : "texte";
        case "formulas":
            return "formules";
        default:
            return block.config.id;
    }
}
