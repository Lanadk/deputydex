import React from "react";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";
import { LucideIcon } from "lucide-react";
import {IconType} from "react-icons";

type GridCols = 1 | 2 | 3 | 4;

interface AnchorSectionBlockProps {
    className?: string;
    /** Doit correspondre à l'id dans STATISTICS_SECTIONS → ancre de navigation */
    id: string;
    /** Titre de la section */
    title: string;
    /** Description courte */
    description?: string;
    /** Icône Lucide */
    icon: LucideIcon | IconType;
    /** Nombre de colonnes de la grille de contenu (défaut: 2) */
    cols?: GridCols;
    /** Colonnes de la grille sous 640 px (défaut: 1) ; avec 2, les enfants de large span doivent occuper les deux colonnes. */
    mobileCols?: MobileCols;
    /** Composants charts / tables / etc. */
    children: React.ReactNode;
}

export const GRID_COLS_CLASS: Record<GridCols, string> = {
    1: "grid-cols-1",
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 xl:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4",
};

type MobileCols = 1 | 2;

/** Colonnes de la grille sous 640 px : une par défaut, deux pour une grille de petits blocs (KPI en 2×2). */
const GRID_COLS_MOBILE_2_CLASS: Record<GridCols, string> = {
    1: "grid-cols-1",
    2: "grid-cols-2 md:grid-cols-2",
    3: "grid-cols-2 md:grid-cols-2 xl:grid-cols-3",
    4: "grid-cols-2 sm:grid-cols-2 xl:grid-cols-4",
};

export function gridColsClass(cols: GridCols, mobileCols: MobileCols = 1): string {
    return mobileCols === 2 ? GRID_COLS_MOBILE_2_CLASS[cols] : GRID_COLS_CLASS[cols];
}

/**
 * AnchorSectionBlockLib
 * Bloc de section réutilisable pour toutes les pages /statistiques/*.
 * Fournit : ancre HTML, header (icône + titre + description), grille responsive.
 * Les enfants sont des composants chart/table/card autonomes.
 */
export const AnchorSectionBlockLib: React.FC<AnchorSectionBlockProps> = ({ className,
                                                                                  id,
                                                                                  title,
                                                                                  description,
                                                                                  icon: Icon,
                                                                                  cols = 2,
                                                                                  mobileCols = 1,
                                                                                  children,
                                                                              }: AnchorSectionBlockProps) => {
    return (
        <section
            id={id}
            aria-labelledby={`section-title-${id}`}
            className={cn("scroll-mt-[var(--sticky-offset,2rem)]", className)}
        >
            {/* ── Header de section ── */}
            <div
                className="flex items-start gap-3 mb-5 pb-4 border-b border-main"
            >
                {/* Icône dans un carré accent */}
                <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                    style={{ backgroundColor: "var(--lana-surface-3)" }}
                >
                    <Icon
                        className="w-4 h-4"
                        style={{ color: "var(--lana-accent)" }}
                    />
                </div>

                <div className="flex-1 min-w-0">
                    <h3
                        id={`section-title-${id}`}
                        className="font-bold leading-snug"
                        style={{ color: "var(--lana-foreground)" }}
                    >
                        {title}
                    </h3>
                    {description && (
                        <p
                            className="text-sm mt-0.5 leading-relaxed"
                            style={{ color: "var(--lana-subtitle-accent)" }}
                        >
                            {description}
                        </p>
                    )}
                </div>
            </div>

            {/* ── Grille de contenu ── */}
            <div className={`grid ${gridColsClass(cols, mobileCols)} gap-4`}>
                {children}
            </div>
        </section>
    );
};