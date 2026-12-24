import React from "react";
import type { Ton, VueFigure } from "@/app/(ui)/components/methodologie/explication.types";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";

/**
 * Figure animée du calcul, sur un exemple inventé : des cases ou des barres qui
 * changent d'état à chaque étape. Une couleur par état, des hachures pour ce
 * qu'on retire du calcul, et une clé qui compte chaque couleur.
 */

const teinte = (couleur: string, part: number) => `color-mix(in srgb, var(${couleur}) ${part}%, transparent)`;
const uni = (couleur: string): React.CSSProperties => ({ backgroundColor: `var(${couleur})`, borderColor: `var(${couleur})` });

const TONS: Record<Ton, React.CSSProperties> = {
    fort: uni("--chart-1"),
    second: uni("--chart-2"),
    troisieme: uni("--chart-3"),
    manque: { backgroundColor: teinte("--chart-2", 18), borderColor: "var(--chart-2)" },
    neutre: { backgroundColor: teinte("--chart-1", 28), borderColor: teinte("--chart-1", 55) },
    vide: { backgroundColor: teinte("--foreground", 6), borderColor: "transparent" },
    efface: {
        backgroundImage: `repeating-linear-gradient(45deg, ${teinte("--foreground", 38)} 0 2px, transparent 2px 6px)`,
        borderColor: teinte("--foreground", 38),
        borderStyle: "dashed",
    },
};

type Case = { ton: Ton; nom: string; marque?: string };

type Jour = { seance?: boolean; scrutin?: boolean; reunion?: boolean; vote?: boolean; parole?: boolean; commission?: boolean };

const SEANCE: Jour = { seance: true, scrutin: true };
const MOIS: Jour[] = [
    { ...SEANCE, vote: true }, { ...SEANCE, vote: true, commission: true, reunion: true }, { reunion: true, commission: true }, { ...SEANCE }, {},
    { ...SEANCE }, { seance: true, parole: true }, { reunion: true }, { ...SEANCE, vote: true, parole: true }, {},
    { ...SEANCE, vote: true }, { ...SEANCE }, { reunion: true, commission: true }, { seance: true }, {},
    { ...SEANCE, parole: true }, { ...SEANCE }, {}, { reunion: true }, {},
];

type Scrutin = { censure?: boolean; impossible?: boolean; vote?: "personnel" | "delegation" };

const SCRUTINS: Scrutin[] = Array.from({ length: 40 }, (_, i): Scrutin => {
    if (i === 12 || i === 29) return { censure: true };
    if (i >= 34 && i < 38) return { impossible: true };
    if (i % 4 === 0) return { vote: "personnel" };
    if (i % 7 === 3) return { vote: "delegation" };
    return {};
});

const attendu = (j: Jour) => Boolean(j.scrutin || j.reunion);
const present = (j: Jour) => Boolean(j.vote || j.parole || j.commission);

type Figure<T extends VueFigure["type"]> = Extract<VueFigure, { type: T }>;

function etatJour(j: Jour, vue: Figure<"jours">["vue"]): Case {
    const horsAttente: Case = { ton: "efface", nom: "non attendus" };
    switch (vue) {
        case "calendrier":
            return { ton: "neutre", nom: "jours ouvrés" };
        case "seances":
            return j.seance ? { ton: "fort", nom: "séances tenues" } : { ton: "efface", nom: "sans séance" };
        case "attendus":
            return attendu(j) ? { ton: "neutre", nom: "attendus" } : horsAttente;
        case "presents":
            if (present(j)) return { ton: "fort", nom: "avec une trace" };
            return attendu(j) ? { ton: "manque", nom: "attendus, sans trace" } : horsAttente;
        case "taux":
            if (!attendu(j)) return horsAttente;
            return present(j) ? { ton: "fort", nom: "présents" } : { ton: "manque", nom: "attendus, sans trace" };
        case "sources": {
            const marque = `${j.vote ? "V" : ""}${j.parole ? "P" : ""}${j.commission ? "C" : ""}`;
            if (present(j)) return { ton: "fort", nom: "présents", marque };
            return attendu(j) ? { ton: "manque", nom: "attendus, sans trace" } : horsAttente;
        }
    }
}

function etatScrutin(s: Scrutin, vue: Figure<"scrutins">["vue"]): Case {
    const vote: Case = s.vote === "personnel" ? { ton: "fort", nom: "votes en personne" }
        : s.vote === "delegation" ? { ton: "troisieme", nom: "par délégation" }
            : { ton: "neutre", nom: "sans vote" };
    if (s.censure) return vue === "tous" ? { ton: "second", nom: "motions de censure" } : { ton: "efface", nom: "censures retirées" };
    if (s.impossible && (vue === "possibles" || vue === "taux")) return { ton: "efface", nom: "sans possibilité de voter" };
    if (vue !== "taux") return vote;
    return s.vote === "personnel" ? vote : { ton: "manque", nom: "sans vote en personne" };
}

const part = (n: number, total: number) => Math.round((100 * n) / total);

function legendeJours(vue: Figure<"jours">["vue"]): string {
    const attendus = MOIS.filter(attendu);
    const venus = attendus.filter(present).length;
    const compter = (test: (j: Jour) => boolean | undefined) => MOIS.filter(test).length;
    switch (vue) {
        case "calendrier": return `Un mois de ${MOIS.length} jours ouvrés.`;
        case "seances": return `${compter((j) => j.seance)} jours de séance réellement tenue.`;
        case "attendus": return `${attendus.length} jours où il est attendu, sur ${MOIS.length}.`;
        case "presents": return `${compter(present)} jours avec une trace de sa présence.`;
        case "sources": return `V : vote (${compter((j) => j.vote)}), P : parole (${compter((j) => j.parole)}), C : commission (${compter((j) => j.commission)}).`;
        case "taux": return `${venus} jours présents sur ${attendus.length} attendus : ${part(venus, attendus.length)} %.`;
    }
}

function legendeScrutins(vue: Figure<"scrutins">["vue"]): string {
    const horsCensure = SCRUTINS.filter((s) => !s.censure);
    const possibles = horsCensure.filter((s) => !s.impossible).length;
    const personnels = horsCensure.filter((s) => s.vote === "personnel").length;
    const delegations = horsCensure.filter((s) => s.vote === "delegation").length;
    switch (vue) {
        case "tous": return `${SCRUTINS.length} scrutins, dont 2 motions de censure.`;
        case "hors-censure": return `${SCRUTINS.length} − 2 motions de censure = ${horsCensure.length} scrutins.`;
        case "possibles": return `${horsCensure.length} − ${horsCensure.length - possibles} votes impossibles = ${possibles} scrutins où il pouvait voter.`;
        case "delegations": return `${personnels} votes en personne, ${delegations} par délégation.`;
        case "taux": return `${personnels} votes en personne sur ${possibles} : ${part(personnels, possibles)} %.`;
    }
}

function Pastille({ ton, className, children }: Readonly<{ ton: Ton; className?: string; children?: React.ReactNode }>) {
    return (
        <span data-ton={ton} className={cn("flex shrink-0 items-center justify-center rounded border transition-all duration-500", ton === "fort" && "text-[var(--background)]", className)} style={TONS[ton]}>
            {children}
        </span>
    );
}

function Cases({ cases, colonnes }: Readonly<{ cases: Case[]; colonnes: string }>) {
    // La clé compte chaque état présent : « 7 présent », « 2 censure retirée ».
    const cle = new Map<string, { ton: Ton; nom: string; nombre: number }>();
    for (const { ton, nom } of cases) {
        const entree = cle.get(`${ton}|${nom}`) ?? { ton, nom, nombre: 0 };
        cle.set(`${ton}|${nom}`, { ...entree, nombre: entree.nombre + 1 });
    }
    return (
        <>
            <div aria-hidden="true" className={cn("grid gap-1.5", colonnes)}>
                {cases.map((c, i) => <Pastille key={i} ton={c.ton} className="aspect-square text-[10px] font-bold">{c.marque}</Pastille>)}
            </div>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                {[...cle.values()].map((entree) => (
                    <li key={`${entree.ton}|${entree.nom}`} className="flex items-center gap-1.5">
                        <Pastille ton={entree.ton} className="h-3.5 w-3.5" />
                        <span><strong className="tabular-nums">{entree.nombre}</strong> {entree.nom}</span>
                    </li>
                ))}
            </ul>
        </>
    );
}

function Barres({ figure }: Readonly<{ figure: Figure<"barres"> }>) {
    const max = Math.max(...figure.barres.map((b) => b.valeur), figure.seuil?.valeur ?? 0, 1);
    return (
        <ul className="flex flex-col gap-2">
            {figure.barres.map((barre, i) => (
                <li key={i} className="grid grid-cols-[minmax(0,7rem)_minmax(0,1fr)_auto] items-center gap-2 text-xs">
                    <span className="truncate">{barre.nom}</span>
                    <span aria-hidden="true" className="relative h-5">
                        <span data-ton={barre.ton} className="block h-full rounded border transition-all duration-500" style={{ ...TONS[barre.ton], width: `${(100 * barre.valeur) / max}%` }} />
                        {figure.seuil && <span className="absolute inset-y-0 border-l-2 border-dashed border-accent" style={{ left: `${(100 * figure.seuil.valeur) / max}%` }} />}
                    </span>
                    <span className="font-semibold tabular-nums">{barre.affiche ?? barre.valeur}</span>
                </li>
            ))}
            {figure.seuil && <li className="text-xs text-subtitle-accent">Trait en pointillés : {figure.seuil.nom}.</li>}
        </ul>
    );
}

function dessiner(figure: VueFigure): { dessin: React.ReactNode; legende: string } {
    switch (figure.type) {
        case "jours":
            return { dessin: <Cases cases={MOIS.map((j) => etatJour(j, figure.vue))} colonnes="grid-cols-10" />, legende: legendeJours(figure.vue) };
        case "scrutins":
            return { dessin: <Cases cases={SCRUTINS.map((s) => etatScrutin(s, figure.vue))} colonnes="grid-cols-[repeat(20,minmax(0,1fr))]" />, legende: legendeScrutins(figure.vue) };
        case "cases": {
            const cases = figure.groupes.flatMap(({ nombre, ton, nom }) => Array.from({ length: nombre }, () => ({ ton, nom })));
            return { dessin: <Cases cases={cases} colonnes="grid-cols-10" />, legende: figure.legende };
        }
        case "barres":
            return { dessin: <Barres figure={figure} />, legende: figure.legende };
    }
}

export function FigureCalcul({ figure }: Readonly<{ figure: VueFigure }>) {
    const { dessin, legende } = dessiner(figure);
    return (
        <figure className="flex flex-col gap-3 rounded-lg border border-main bg-surface-1 p-4">
            {dessin}
            <figcaption aria-live="polite" className="text-sm">
                <strong>{legende}</strong>{" "}
                <span className="text-subtitle-accent">Exemple inventé.</span>
            </figcaption>
        </figure>
    );
}
