import React from "react";
import Link from "next/link";
import { Armchair, BarChart3, CalendarDays, Hash, LineChart, PieChart, Radar, ScatterChart, Table2, type LucideIcon } from "lucide-react";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";
import type { ExplicationGraphique, FormeGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { cheminGraphique } from "@/app/(ui)/components/methodologie/lien-comprendre";

const ICONES: Record<FormeGraphique, LucideIcon> = {
    "Barres": BarChart3,
    "Courbes": LineChart,
    "Anneau": PieChart,
    "Radar": Radar,
    "Nuage de points": ScatterChart,
    "Calendrier": CalendarDays,
    "Hémicycle": Armchair,
    "Chiffre clé": Hash,
    "Tableau": Table2,
};

interface Props {
    graphique: ExplicationGraphique;
    couleur: string;
    /** Celui dont l'aperçu est montré à côté. */
    apercu: boolean;
    onSurvol: (id: string) => void;
}

export function CarteGraphique({ graphique: g, couleur, apercu, onSurvol }: Readonly<Props>) {
    const Icone = ICONES[g.forme];
    return (
        <Link
            href={cheminGraphique(g.id)}
            prefetch={false}
            onMouseEnter={() => onSurvol(g.id)}
            onFocus={() => onSurvol(g.id)}
            className={cn("flex items-center gap-4 rounded-xl border bg-surface-2 p-4 hover:bg-surface-3", apercu ? "border-main lg:border-accent" : "border-main")}
        >
            <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg" style={{ background: `color-mix(in srgb, var(${couleur}) 18%, transparent)` }}>
                <Icone className="h-5 w-5" />
            </span>
            <span className="flex min-w-0 flex-col gap-1">
                <span className="font-semibold leading-snug">{g.titre}</span>
                <span className="text-sm leading-relaxed text-subtitle-accent">{g.montre}</span>
            </span>
        </Link>
    );
}
