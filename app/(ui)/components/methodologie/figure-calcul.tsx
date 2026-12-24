import React from "react";
import type { VueFigure } from "@/app/(ui)/components/methodologie/explication.types";
import { cn } from "@/app/(ui)/component-library/_core/utils/cn";

/**
 * Figure animée du calcul : un mois inventé (jours) ou une série de scrutins
 * inventée, dont les cases changent d'état à chaque étape.
 */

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

const NEUTRE = "bg-surface-3";
const EFFACE = "bg-surface-3 opacity-25";
const FORT = "bg-[var(--chart-1)] text-[var(--background)]";
const SECOND = "bg-[var(--chart-2)] text-[var(--background)]";
const MANQUE = "border-2 border-[var(--chart-1)]";

type Etat = { classe: string; marque?: string };

function etatJour(j: Jour, vue: Extract<VueFigure, { type: "jours" }>["vue"]): Etat {
    switch (vue) {
        case "calendrier":
            return { classe: NEUTRE };
        case "seances":
            return { classe: j.seance ? FORT : EFFACE };
        case "attendus":
            return { classe: attendu(j) ? MANQUE : EFFACE };
        case "presents":
            if (present(j)) return { classe: FORT };
            return { classe: attendu(j) ? MANQUE : EFFACE };
        case "sources":
            return { classe: present(j) ? FORT : EFFACE, marque: `${j.vote ? "V" : ""}${j.parole ? "P" : ""}${j.commission ? "C" : ""}` };
        case "taux":
            if (!attendu(j)) return { classe: EFFACE };
            return { classe: present(j) ? FORT : MANQUE };
    }
}

function etatScrutin(s: Scrutin, vue: Extract<VueFigure, { type: "scrutins" }>["vue"]): Etat {
    const couleurs = { personnel: FORT, delegation: SECOND };
    const vote = s.vote ? couleurs[s.vote] : NEUTRE;
    if (vue === "tous") return { classe: s.censure ? MANQUE : vote };
    if (s.censure) return { classe: EFFACE };
    if (vue === "hors-censure") return { classe: vote };
    if (vue === "delegations") return { classe: s.vote ? vote : EFFACE };
    if (s.impossible) return { classe: EFFACE };
    if (vue === "possibles") return { classe: vote };
    return { classe: s.vote === "personnel" ? FORT : MANQUE };
}

const part = (n: number, total: number) => Math.round((100 * n) / total);

function legendeJours(vue: Extract<VueFigure, { type: "jours" }>["vue"]): string {
    const attendus = MOIS.filter(attendu);
    const venus = attendus.filter(present).length;
    const compter = (test: (j: Jour) => boolean | undefined) => MOIS.filter(test).length;
    switch (vue) {
        case "calendrier": return `Un mois de ${MOIS.length} jours ouvrés.`;
        case "seances": return `${compter((j) => j.seance)} jours de séance réellement tenue.`;
        case "attendus": return `${attendus.length} jours où il est attendu (encadrés).`;
        case "presents": return `${compter(present)} jours avec une trace de sa présence.`;
        case "sources": return `V : vote (${compter((j) => j.vote)}), P : parole (${compter((j) => j.parole)}), C : commission (${compter((j) => j.commission)}).`;
        case "taux": return `${venus} jours présents sur ${attendus.length} attendus : ${part(venus, attendus.length)} %.`;
    }
}

function legendeScrutins(vue: Extract<VueFigure, { type: "scrutins" }>["vue"]): string {
    const horsCensure = SCRUTINS.filter((s) => !s.censure);
    const possibles = horsCensure.filter((s) => !s.impossible).length;
    const personnels = horsCensure.filter((s) => s.vote === "personnel").length;
    const delegations = horsCensure.filter((s) => s.vote === "delegation").length;
    switch (vue) {
        case "tous": return `${SCRUTINS.length} scrutins, dont 2 motions de censure (encadrées).`;
        case "hors-censure": return `${horsCensure.length} scrutins après retrait des motions de censure.`;
        case "possibles": return `${possibles} scrutins où il pouvait voter.`;
        case "delegations": return `${personnels} votes en personne, ${delegations} par délégation.`;
        case "taux": return `${personnels} votes en personne sur ${possibles} : ${part(personnels, possibles)} %.`;
    }
}

export function FigureCalcul({ figure }: Readonly<{ figure: VueFigure }>) {
    const cases = figure.type === "jours" ? MOIS.map((j) => etatJour(j, figure.vue)) : SCRUTINS.map((s) => etatScrutin(s, figure.vue));

    return (
        <figure className="flex flex-col gap-2 rounded-lg border border-main bg-surface-1 p-4">
            <div aria-hidden="true" className={cn("grid gap-1.5", figure.type === "jours" ? "grid-cols-10" : "grid-cols-[repeat(20,minmax(0,1fr))]")}>
                {cases.map((etat, i) => (
                    <span key={i} className={cn("flex aspect-square items-center justify-center rounded text-[10px] font-bold transition-all duration-500", etat.classe)}>
                        {etat.marque}
                    </span>
                ))}
            </div>
            <figcaption aria-live="polite" className="text-sm">
                <strong>{figure.type === "jours" ? legendeJours(figure.vue) : legendeScrutins(figure.vue)}</strong>{" "}
                <span className="text-subtitle-accent">Exemple inventé.</span>
            </figcaption>
        </figure>
    );
}
