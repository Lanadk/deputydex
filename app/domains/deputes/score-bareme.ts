import { ScoreBaremeDTO } from "@/app/domains/deputes/dto/score-bareme.dto";
import { calculerScoresDeputes, PercentileTheme, PoidsThemes, ScorePersonnaliseDepute } from "@/app/domains/deputes/score-personnalise";
import { calculerScoresGroupes, ScorePersonnaliseGroupe } from "@/app/domains/groupes/score-personnalise";

/** Poids par défaut du barème, par id de thème (en %). */
export function poidsParDefaut(bareme: ScoreBaremeDTO): Record<string, number> {
    return Object.fromEntries(bareme.themes.map((t) => [t.id, t.poids]));
}

/**
 * Barème choisi ramené aux thèmes du barème : un thème absent compte pour 0.
 * Null si ce qui reste ne fait pas 100 % (barème enregistré pour d'autres
 * thèmes) : on retombe alors sur le barème par défaut.
 */
export function poidsApplicables(bareme: ScoreBaremeDTO, choisis: PoidsThemes): Record<string, number> | null {
    const poids = Object.fromEntries(bareme.themes.map((t) => [t.id, Math.max(0, choisis[t.id] ?? 0)]));
    const total = Object.values(poids).reduce((somme, p) => somme + p, 0);
    return Math.abs(total - 100) < 0.05 ? poids : null;
}

/** Même barème : mêmes poids, thème par thème (au dixième près). */
export function memeBareme(a: PoidsThemes, b: PoidsThemes): boolean {
    const ids = new Set([...Object.keys(a), ...Object.keys(b)]);
    return [...ids].every((id) => Math.abs((a[id] ?? 0) - (b[id] ?? 0)) < 0.05);
}

export type ScoresBareme = {
    /** Par uid de député. */
    deputes: Map<string, ScorePersonnaliseDepute>;
    /** Par code de groupe. */
    groupes: Map<string, ScorePersonnaliseGroupe>;
};

/** Score global des députés et des groupes de la législature avec `poids`, par la même règle que les vues. */
export function calculerScoresBareme(bareme: ScoreBaremeDTO, poids: PoidsThemes): ScoresBareme {
    const percentiles: PercentileTheme[] = bareme.deputes.flatMap((d) =>
        bareme.themes.map((t, i) => ({ acteurUid: d.uid, groupeUid: d.groupeUid, theme: t.id, percentile: d.percentiles[i] ?? null }))
    );
    const deputes = calculerScoresDeputes(percentiles, poids);

    const codeDuGroupe = new Map(bareme.groupes.map((g) => [g.uid, g.code]));
    const membres = deputes.filter((d) => d.groupeUid !== null && codeDuGroupe.has(d.groupeUid));
    const groupes = calculerScoresGroupes(membres).flatMap((g) => {
        const code = codeDuGroupe.get(g.groupeUid);
        return code === undefined ? [] : [[code, g] as const];
    });

    return { deputes: new Map(deputes.map((d) => [d.acteurUid, d])), groupes: new Map(groupes) };
}
