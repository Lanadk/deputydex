import { part, type Case, type Figure } from "@/app/(ui)/components/methodologie/figures/commun";

/** Un mois inventé : ses jours, et ce que chaque étape du calcul en retient. */

type Jour = { seance?: boolean; scrutin?: boolean; reunion?: boolean; vote?: boolean; parole?: boolean; commission?: boolean };

const SEANCE: Jour = { seance: true, scrutin: true };
const MOIS: Jour[] = [
    { ...SEANCE, vote: true }, { ...SEANCE, vote: true, commission: true, reunion: true }, { reunion: true, commission: true }, { ...SEANCE }, {},
    { ...SEANCE }, { seance: true, parole: true }, { reunion: true }, { ...SEANCE, vote: true, parole: true }, {},
    { ...SEANCE, vote: true }, { ...SEANCE }, { reunion: true, commission: true }, { seance: true }, {},
    { ...SEANCE, parole: true }, { ...SEANCE }, {}, { reunion: true }, {},
];

const attendu = (j: Jour) => Boolean(j.scrutin || j.reunion);
const present = (j: Jour) => Boolean(j.vote || j.parole || j.commission);

export const casesJours = (vue: Figure<"jours">["vue"]): Case[] => MOIS.map((j) => etatJour(j, vue));

function etatJour(j: Jour, vue: Figure<"jours">["vue"]): Case {
    const horsAttente: Case = { tone: "struck", name: "non attendus" };
    switch (vue) {
        case "calendrier":
            return { tone: "neutral", name: "jours ouvrés" };
        case "seances":
            return j.seance ? { tone: "strong", name: "séances tenues" } : { tone: "struck", name: "sans séance" };
        case "attendus":
            return attendu(j) ? { tone: "neutral", name: "attendus" } : horsAttente;
        case "presents":
            if (present(j)) return { tone: "strong", name: "avec une trace" };
            return attendu(j) ? { tone: "missing", name: "attendus, sans trace" } : horsAttente;
        case "taux":
            if (!attendu(j)) return horsAttente;
            return present(j) ? { tone: "strong", name: "présents" } : { tone: "missing", name: "attendus, sans trace" };
        case "sources": {
            const marque = `${j.vote ? "V" : ""}${j.parole ? "P" : ""}${j.commission ? "C" : ""}`;
            if (present(j)) return { tone: "strong", name: "présents", mark: marque };
            return attendu(j) ? { tone: "missing", name: "attendus, sans trace" } : horsAttente;
        }
    }
}

export function legendeJours(vue: Figure<"jours">["vue"]): string {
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
