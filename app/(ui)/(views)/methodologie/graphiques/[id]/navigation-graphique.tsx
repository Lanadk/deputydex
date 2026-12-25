"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, Calculator, HelpCircle, ListChecks, TriangleAlert } from "lucide-react";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";
import { activeAnchor } from "@/app/(ui)/component-library/template/sections/anchor-section/active-anchor";
import type { MethodologieThemeId } from "@/app/(ui)/components/methodologie/methodologie.types";

export const PARTIES = [
    { id: "graphique", titre: "Le graphique", label: "Graphique", icon: BarChart3 },
    { id: "calcul", titre: "Le calcul", label: "Calcul", icon: Calculator },
    { id: "regles", titre: "Les règles", label: "Règles", icon: ListChecks },
    { id: "choix", titre: "Les choix", label: "Choix", icon: HelpCircle },
    { id: "limites", titre: "Les limites", label: "Limites", icon: TriangleAlert },
];

/** La partie en cours de lecture, comme dans les sommaires du site (`activeAnchor`). */
function usePartieActive() {
    const [active, setActive] = useState<string>(PARTIES[0]!.id);
    useEffect(() => {
        const mesurer = () => {
            const positions = PARTIES.flatMap(({ id }) => {
                const el = document.getElementById(id);
                if (!el) return [];
                return [{ id, top: el.getBoundingClientRect().top, line: Number.parseFloat(getComputedStyle(el).scrollMarginTop) || 0 }];
            });
            setActive((courante) => activeAnchor(positions, courante) ?? courante);
        };
        mesurer();
        window.addEventListener("scroll", mesurer, { passive: true });
        window.addEventListener("resize", mesurer);
        return () => {
            window.removeEventListener("scroll", mesurer);
            window.removeEventListener("resize", mesurer);
        };
    }, []);
    return active;
}

/** Barre toujours visible : de quel graphique on parle, revenir à son rayon, et se situer dans la page. */
export function NavigationGraphique({ titre, theme }: Readonly<{ titre: string; theme: MethodologieThemeId }>) {
    const active = usePartieActive();

    return (
        <div className="sticky top-[var(--barre-mobile-hauteur)] z-30 -mx-4 flex flex-col gap-2 border-b border-main bg-main px-4 py-2 sm:-mx-6 sm:px-6 lg:top-0 lg:mx-0 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:px-0">
            <div className="flex min-w-0 items-baseline gap-3">
                <Link href={`/methodologie#${theme}`} className="shrink-0 text-sm font-medium text-accent hover:underline">
                    ← <span className="sr-only sm:not-sr-only">Méthodologie</span>
                </Link>
                <p className="min-w-0 text-sm font-semibold leading-snug">{titre}</p>
            </div>
            <nav aria-label="Parties de la page" className="shrink-0">
                <ol className="grid grid-cols-5 gap-1 text-sm lg:flex">
                    {PARTIES.map((partie) => (
                        <li key={partie.id}>
                            <a
                                href={`#${partie.id}`}
                                aria-current={partie.id === active ? "location" : undefined}
                                className={cn(
                                    "block border-b-2 px-1 py-1 text-center lg:px-3",
                                    partie.id === active ? "border-accent font-semibold text-accent" : "border-transparent text-subtitle-accent hover:border-main",
                                )}
                            >
                                <span className="lg:hidden">{partie.label}</span>
                                <span className="hidden lg:inline">{partie.titre}</span>
                            </a>
                        </li>
                    ))}
                </ol>
            </nav>
        </div>
    );
}
