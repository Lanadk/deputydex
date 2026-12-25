import { part, type Case, type Figure } from "@/app/(ui)/components/methodologie/figures/commun";

/** Quarante scrutins inventés, dont deux motions de censure. */

type Scrutin = { censure?: boolean; impossible?: boolean; vote?: "personnel" | "delegation" };

const SCRUTINS: Scrutin[] = Array.from({ length: 40 }, (_, i): Scrutin => {
    if (i === 12 || i === 29) return { censure: true };
    if (i >= 34 && i < 38) return { impossible: true };
    if (i % 4 === 0) return { vote: "personnel" };
    if (i % 7 === 3) return { vote: "delegation" };
    return {};
});

export const casesScrutins = (vue: Figure<"scrutins">["vue"]): Case[] => SCRUTINS.map((s) => etatScrutin(s, vue));

function etatScrutin(s: Scrutin, vue: Figure<"scrutins">["vue"]): Case {
    const vote: Case = s.vote === "personnel" ? { tone: "strong", name: "votes en personne" }
        : s.vote === "delegation" ? { tone: "third", name: "par délégation" }
            : { tone: "neutral", name: "sans vote" };
    if (s.censure) return vue === "tous" ? { tone: "second", name: "motions de censure" } : { tone: "struck", name: "censures retirées" };
    if (s.impossible && (vue === "possibles" || vue === "taux")) return { tone: "struck", name: "sans possibilité de voter" };
    if (vue !== "taux") return vote;
    return s.vote === "personnel" ? vote : { tone: "missing", name: "sans vote en personne" };
}

export function legendeScrutins(vue: Figure<"scrutins">["vue"]): string {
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
