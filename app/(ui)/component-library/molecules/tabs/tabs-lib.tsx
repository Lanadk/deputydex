"use client";

import React, { useRef } from "react";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";

export type TabLibItem = {
    id: string;
    label: string;
    /** Petite pastille après le libellé (ex. un nombre de mesures) */
    badge?: string | number;
};

/**
 * `underline` : onglets soulignés (par défaut).
 * `segmented` : sélecteur en pastilles, onglet actif rempli ; à utiliser pour
 * distinguer un niveau d'onglets d'un autre niveau souligné sur la même page.
 */
export type TabsLibVariant = "underline" | "segmented";

interface TabsLibProps {
    className?: string;
    tabs: TabLibItem[];
    activeId: string;
    onChange: (id: string) => void;
    /** Nom de la liste d'onglets pour les lecteurs d'écran */
    ariaLabel: string;
    /** Préfixe des id (onglet ↔ panneau), unique dans la page */
    idPrefix: string;
    variant?: TabsLibVariant;
    /** Occupe toute la largeur, chaque onglet en part égale (ex. deux moitiés). */
    fullWidth?: boolean;
}

/** Attributs du panneau associé à un onglet (à poser sur le conteneur du contenu). */
export function tabPanelProps(idPrefix: string, id: string) {
    return {
        role: "tabpanel" as const,
        id: `${idPrefix}-panel-${id}`,
        "aria-labelledby": `${idPrefix}-tab-${id}`,
        tabIndex: 0,
    };
}

/**
 * Liste d'onglets accessible (motif ARIA « tabs ») : un seul onglet dans
 * l'ordre de tabulation, flèches gauche/droite, Début/Fin pour changer
 * d'onglet. Le contenu est rendu par l'appelant, avec `tabPanelProps`.
 */
export function TabsLib({ className, tabs, activeId, onChange, ariaLabel, idPrefix, variant = "underline", fullWidth = false }: TabsLibProps) {
    const refs = useRef<(HTMLButtonElement | null)[]>([]);

    const select = (index: number) => {
        const tab = tabs[(index + tabs.length) % tabs.length];
        if (!tab) return;
        onChange(tab.id);
        refs.current[(index + tabs.length) % tabs.length]?.focus();
    };

    const onKeyDown = (e: React.KeyboardEvent, index: number) => {
        if (e.key === "ArrowRight") select(index + 1);
        else if (e.key === "ArrowLeft") select(index - 1);
        else if (e.key === "Home") select(0);
        else if (e.key === "End") select(tabs.length - 1);
        else return;
        e.preventDefault();
    };

    return (
        <div className={cn(`tabs-lib tabs-lib--${variant}`, fullWidth && "tabs-lib--full", className)} role="tablist" aria-label={ariaLabel}>
            {tabs.map((tab, i) => {
                const active = tab.id === activeId;
                return (
                    <button
                        key={tab.id}
                        ref={(el) => { refs.current[i] = el; }}
                        type="button"
                        role="tab"
                        id={`${idPrefix}-tab-${tab.id}`}
                        aria-selected={active}
                        aria-controls={`${idPrefix}-panel-${tab.id}`}
                        tabIndex={active ? 0 : -1}
                        className={`tabs-lib__tab ${active ? "tabs-lib__tab--active" : ""}`}
                        onClick={() => onChange(tab.id)}
                        onKeyDown={(e) => onKeyDown(e, i)}
                    >
                        {/* Copie invisible du libellé en gras superposée : l'onglet a la largeur de son état actif,
                            les onglets voisins ne bougent pas d'un pixel quand il devient actif. */}
                        <span className="tabs-lib__label">
                            <span>{tab.label}</span>
                            <span className="tabs-lib__label-gras" aria-hidden="true">{tab.label}</span>
                        </span>
                        {tab.badge !== undefined && <span className="tabs-lib__badge">{tab.badge}</span>}
                    </button>
                );
            })}
        </div>
    );
}
