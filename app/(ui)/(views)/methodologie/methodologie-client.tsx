"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Armchair, BarChart3, CalendarDays, Hash, LineChart, PieChart, Radar, ScatterChart, type LucideIcon } from "lucide-react";
import { BaseLayout } from "@/app/(ui)/component-library/template/base-layout/base-layout-lib";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";
import { GRAPHIQUES } from "@/app/(ui)/components/methodologie/explications";
import type { ExplicationGraphique, FormeGraphique } from "@/app/(ui)/components/methodologie/explication.types";
import { cheminGraphique } from "@/app/(ui)/components/methodologie/lien-comprendre";
import { METHODOLOGIES_A_VENIR, type MethodologieAVenir } from "@/app/(ui)/components/methodologie/a-venir";
import { ListeAVenir } from "@/app/(ui)/(views)/methodologie/liste-a-venir";
import { ApercuGraphique } from "@/app/(ui)/(views)/methodologie/apercu-graphique";
import { METHODOLOGIE_THEMES } from "@/app/(ui)/components/methodologie/methodologie.themes";
import type { MethodologieTheme } from "@/app/(ui)/components/methodologie/methodologie.types";

const ICONES: Record<FormeGraphique, LucideIcon> = {
    "Barres": BarChart3,
    "Courbes": LineChart,
    "Anneau": PieChart,
    "Radar": Radar,
    "Nuage de points": ScatterChart,
    "Calendrier": CalendarDays,
    "Hémicycle": Armchair,
    "Chiffre clé": Hash,
};

const PREUVES = [
    { titre: "Le vrai graphique", texte: "Celui du site, avec le député ou le scrutin de votre choix.", couleur: "--chart-1" },
    { titre: "Le calcul, pas à pas", texte: "Sur un exemple réduit : ce qui est compté, ce qui est écarté.", couleur: "--chart-2" },
    { titre: "Le code exact", texte: "Les lignes qui font chaque étape, surlignées.", couleur: "--chart-3" },
    { titre: "Les choix et limites", texte: "La raison de chaque règle, et ce que le chiffre ne dit pas.", couleur: "--chart-5" },
];

const VERIFIER = [
    { href: "https://github.com/Lanadk/deputydex-data", titre: "Le code des calculs" },
    { href: "https://github.com/Lanadk/deputydex-data/blob/master/src/workflow/aggregat/VALIDATION.md", titre: "Les vérifications passées" },
    { href: "/data-sources", titre: "Les données sources" },
    { href: "https://github.com/Lanadk/deputydex/issues/new", titre: "Signaler une erreur" },
];

/** Sans accents ni casse : « presence » trouve « Présence ». */
const normaliser = (texte: string) => texte.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

type Rayon = { theme: MethodologieTheme; graphiques: ExplicationGraphique[]; aVenir: MethodologieAVenir[] };

/** Les thèmes qui répondent à la recherche, avec leurs seuls graphiques concernés. */
function rayons(recherche: string): Rayon[] {
    const mots = normaliser(recherche).split(/\s+/).filter(Boolean);
    const trouve = (...textes: string[]) => {
        const texte = normaliser(textes.join(" "));
        return mots.every((mot) => texte.includes(mot));
    };
    return METHODOLOGIE_THEMES
        .map((theme) => ({
            theme,
            graphiques: GRAPHIQUES.filter((g) => g.theme === theme.id && trouve(theme.title, g.titre, g.montre, ...g.regles.map((r) => r.title))),
            aVenir: METHODOLOGIES_A_VENIR.filter((m) => m.theme === theme.id && trouve(theme.title, m.titre, m.lieu)),
        }))
        .filter((r) => r.graphiques.length + r.aVenir.length > 0);
}

export default function MethodologieClient() {
    const [recherche, setRecherche] = useState("");
    const [survole, setSurvole] = useState("");
    const liste = rayons(recherche);
    const visibles = liste.flatMap((r) => r.graphiques);
    const apercu = visibles.find((g) => g.id === survole) ?? visibles[0];
    const couleurApercu = METHODOLOGIE_THEMES.find((t) => t.id === apercu?.theme)?.couleur ?? "--chart-1";

    return (
        <BaseLayout>
            <div className="mx-auto flex max-w-6xl flex-col gap-14 pb-16">
                <header className="flex flex-col gap-3 pt-2">
                    <p className="text-xs font-semibold uppercase tracking-widest text-subtitle-accent">Bibliothèque</p>
                    <h1 className="text-3xl font-bold sm:text-4xl">Méthodologie</h1>
                    <p className="max-w-2xl text-base leading-relaxed text-subtitle-accent">
                        D&apos;où vient chaque chiffre du site, comment il est calculé et ce qu&apos;il ne dit pas. À vérifier par vous-même.
                    </p>
                </header>

                <section aria-labelledby="methodologie-preuves" className="flex flex-col gap-5">
                    <h2 id="methodologie-preuves" className="text-xl font-bold">Comment nous le démontrons</h2>
                    <ol className="grid grid-cols-2 gap-6 lg:grid-cols-4">
                        {PREUVES.map((preuve, i) => (
                            <li key={preuve.titre} className="flex flex-col gap-2 pt-4" style={{ borderTop: `3px solid var(${preuve.couleur})` }}>
                                <span className="text-sm font-bold text-subtitle-accent">{i + 1}</span>
                                <span className="font-semibold">{preuve.titre}</span>
                                <span className="text-sm leading-relaxed text-subtitle-accent">{preuve.texte}</span>
                            </li>
                        ))}
                    </ol>
                </section>

                <div className="flex flex-col gap-4 border-t border-main pt-10">
                    <input
                        type="search"
                        value={recherche}
                        onChange={(e) => setRecherche(e.target.value)}
                        placeholder="Rechercher : présence, vote, retenue…"
                        aria-label="Rechercher une méthodologie"
                        className="h-12 w-full max-w-xl rounded-lg border border-main bg-surface-2 px-4 text-base"
                    />
                    <nav aria-label="Thèmes">
                        <ul className="flex flex-wrap gap-2">
                            {liste.map(({ theme }) => (
                                <li key={theme.id}>
                                    <a href={`#${theme.id}`} className="flex items-center gap-2 rounded-full border border-main bg-surface-2 px-4 py-2 text-sm font-medium hover:bg-surface-3">
                                        <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: `var(${theme.couleur})` }} />
                                        {theme.title}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </div>

                {liste.length === 0 && <p className="text-subtitle-accent">Aucune méthodologie ne correspond à « {recherche} ».</p>}

                <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-12">
                    <div className="flex flex-col gap-16">
                        {liste.map(({ theme, graphiques, aVenir }) => (
                            <section key={theme.id} id={theme.id} aria-labelledby={`${theme.id}-titre`} className="flex scroll-mt-20 flex-col gap-6">
                                <div className="flex flex-col gap-2 pl-4" style={{ borderLeft: `4px solid var(${theme.couleur})` }}>
                                    <h2 id={`${theme.id}-titre`} className="text-2xl font-bold">{theme.title}</h2>
                                    <p className="max-w-xl text-sm leading-relaxed text-subtitle-accent">{theme.enBref}</p>
                                </div>

                                <ul className="flex flex-col gap-3">
                                        {graphiques.map((g) => {
                                            const Icone = ICONES[g.forme];
                                            return (
                                                <li key={g.id}>
                                                    <Link
                                                        href={cheminGraphique(g.id)}
                                                        prefetch={false}
                                                        onMouseEnter={() => setSurvole(g.id)}
                                                        onFocus={() => setSurvole(g.id)}
                                                        className={cn(
                                                            "flex items-center gap-4 rounded-xl border bg-surface-2 p-4 hover:bg-surface-3",
                                                            apercu?.id === g.id ? "border-main lg:border-accent" : "border-main",
                                                        )}
                                                    >
                                                        <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg" style={{ background: `color-mix(in srgb, var(${theme.couleur}) 18%, transparent)` }}>
                                                            <Icone className="h-5 w-5" />
                                                        </span>
                                                        <span className="flex min-w-0 flex-col gap-1">
                                                            <span className="font-semibold leading-snug">{g.titre}</span>
                                                            <span className="text-sm leading-relaxed text-subtitle-accent">{g.montre}</span>
                                                        </span>
                                                    </Link>
                                                </li>
                                            );
                                        })}
                                    </ul>

                                {aVenir.length > 0 && <ListeAVenir liste={aVenir} ouverte={recherche.trim() !== ""} />}
                            </section>
                        ))}
                    </div>

                    {apercu && (
                        <div className="hidden lg:block">
                            <div className="sticky top-6 max-h-[calc(100vh-3rem)] overflow-y-auto">
                                <ApercuGraphique graphique={apercu} couleur={couleurApercu} />
                            </div>
                        </div>
                    )}
                </div>

                <section aria-labelledby="methodologie-verifier" className="flex flex-col gap-4 border-t border-main pt-10">
                    <h2 id="methodologie-verifier" className="text-xl font-bold">Vérifier par vous-même</h2>
                    <ul className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
                        {VERIFIER.map((lien) => (
                            <li key={lien.href}>
                                <a href={lien.href} target={lien.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="font-medium text-accent hover:underline">
                                    {lien.titre} →
                                </a>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
        </BaseLayout>
    );
}
