"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BarChart3, Calculator, ChevronLeft, ChevronRight, HelpCircle, TriangleAlert } from "lucide-react";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";
import { activeAnchor } from "@/app/(ui)/component-library/template/sections/anchor-section/active-anchor";
import type { GraphiqueId } from "@/app/(ui)/components/methodologie/explication.types";
import { cheminGraphique } from "@/app/(ui)/components/methodologie/lien-comprendre";
import { GRAPHIQUES_PRESENCE_DEPUTE } from "@/app/(ui)/components/methodologie/explications/presence-depute";

export const PARTIES = [
    { id: "graphique", titre: "Le graphique", label: "Graphique", icon: BarChart3 },
    { id: "calcul", titre: "Le calcul", label: "Calcul", icon: Calculator },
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

function Voisin({ id, libelle, children }: Readonly<{ id: GraphiqueId; libelle: string; children: React.ReactNode }>) {
    return (
        <Link href={cheminGraphique(id)} prefetch={false} aria-label={libelle} title={libelle} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-main hover:bg-surface-3">
            {children}
        </Link>
    );
}

/** Barre toujours visible : revenir, changer de graphique, et se situer dans la page. */
export function NavigationGraphique({ id, parcours }: Readonly<{ id: GraphiqueId; parcours: string }>) {
    const router = useRouter();
    const active = usePartieActive();
    const total = GRAPHIQUES_PRESENCE_DEPUTE.length;
    const rang = GRAPHIQUES_PRESENCE_DEPUTE.findIndex((g) => g.id === id);
    const voisin = (pas: number) => GRAPHIQUES_PRESENCE_DEPUTE[(rang + pas + total) % total]!;

    return (
        <div className="sticky top-[var(--barre-mobile-hauteur)] z-30 -mx-4 flex flex-col gap-2 border-b border-main bg-main px-4 py-2 sm:-mx-6 sm:px-6 lg:top-0 lg:mx-0 lg:flex-row lg:items-center lg:justify-between lg:px-0">
            <div className="flex min-w-0 items-center gap-2">
                <Link href={`/methodologie#${parcours}`} className="shrink-0 text-sm font-medium text-accent hover:underline">
                    ← <span className="hidden sm:inline">Méthodologie</span><span className="sr-only sm:hidden">Méthodologie</span>
                </Link>
                <Voisin id={voisin(-1).id} libelle={`Graphique précédent : ${voisin(-1).titre}`}><ChevronLeft className="h-4 w-4" /></Voisin>
                <select
                    aria-label="Choisir un graphique"
                    value={id}
                    onChange={(e) => router.push(cheminGraphique(e.target.value as GraphiqueId))}
                    className="h-9 min-w-0 flex-1 truncate rounded-lg border border-main bg-surface-2 px-2 text-sm lg:w-80 lg:flex-none"
                >
                    {GRAPHIQUES_PRESENCE_DEPUTE.map((g, i) => <option key={g.id} value={g.id}>{`${i + 1}/${total} · ${g.titre}`}</option>)}
                </select>
                <Voisin id={voisin(1).id} libelle={`Graphique suivant : ${voisin(1).titre}`}><ChevronRight className="h-4 w-4" /></Voisin>
            </div>
            <nav aria-label="Parties de la page">
                <ol className="grid grid-cols-4 gap-1 text-sm lg:flex">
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
