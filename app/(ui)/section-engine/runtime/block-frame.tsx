"use client";

import React from "react";
import {FormulaLib} from "@/app/(ui)/component-library/molecules/formula/formula-lib";
import {AccordionLib} from "@/app/(ui)/component-library/molecules/accordion/accordion-lib";
import {ComingSoonLib} from "@/app/(ui)/component-library/molecules/coming-soon/coming-soon-lib";
import type {EngineExtensions} from "@/app/(ui)/section-engine/core/engine-extensions.types";
import type {SectionBlock} from "@/app/(ui)/section-engine/core/section-block.types";

type BlockFrameProps = {
    block: SectionBlock;
    /** Le rendu du bloc ; `null` pour un bloc sans contenu propre (`formulas`). */
    children: React.ReactNode | null;
    /** Colonnes de la grille sous 640 px : avec 2, un bloc de `colSpan` ≥ 2 (ou sans) occupe la ligne entière. */
    mobileCols?: 1 | 2;
    /** Ancre du sommaire, quand le bloc est un sous-thème. */
    anchorId?: string;
    extensions?: Pick<EngineExtensions, "BlockProfiler" | "useBlockLink">;
};

const NO_EXTENSIONS: EngineExtensions = {};
const useNoBlockLink = () => null;

/**
 * Cellule de grille d'un bloc, commune à tous les types : colonnes et rangées
 * occupées, formules de calcul sous le bloc, mention « bientôt ».
 */
export function BlockFrame({block, children, mobileCols = 1, anchorId, extensions = NO_EXTENSIONS}: BlockFrameProps) {
    const {BlockProfiler, useBlockLink = useNoBlockLink} = extensions;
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
    const lien = useBlockLink(blockId(block), block.comprendre);
    const ancrage = lien ? "relative" : "";

    const contenu = (
        <>
            {children !== null && (BlockProfiler ? <BlockProfiler type={blockType(block)} id={blockId(block)}>{children}</BlockProfiler> : children)}
            {lien}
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

/** Type de bloc pour la mesure, précisé pour un graphique (« chart:bar »). */
function blockType(block: SectionBlock): string {
    return block.type === "chart" ? `chart:${block.config.displayType}` : block.type;
}

/** Identifiant du bloc dans la config de la page (un paragraphe statique n'en a pas). */
function blockId(block: SectionBlock): string {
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
