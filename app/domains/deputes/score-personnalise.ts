import { rankWithTies } from "@/app/_shared/utils/rank";

/**
 * Score global d'un député avec des poids de thèmes choisis par l'utilisateur.
 * Même règle que `agg_deputes_score` (deputydex-data), qui calcule le score
 * avec les poids par défaut de `ref_score_themes` : les deux doivent rester
 * alignées (`npx tsx scripts/check-score-personnalise.ts` les compare).
 */

/** Poids relatif par id de thème. Un poids ≤ 0 (ou absent) écarte le thème. */
export type PoidsThemes = Readonly<Record<string, number>>;

/** Percentile d'un député sur un thème (`agg_deputes_score_themes`). Null : non classé sur ce thème. */
export type PercentileTheme = {
    acteurUid: string;
    groupeUid: string | null;
    theme: string;
    percentile: number | null;
};

export type ScorePersonnaliseDepute = {
    acteurUid: string;
    groupeUid: string | null;
    /** Part du poids total couverte par ses thèmes classés, en %. */
    poidsClasses: number;
    /** Moyenne pondérée de ses percentiles (0 à 1) ; null sans thème classé. */
    moyenne: number | null;
    /** Null (comme rang et effectif) : non classé. */
    score: number | null;
    rang: number | null;
    effectif: number | null;
};

/** Part minimale du poids total (en %) que ses thèmes classés doivent couvrir pour qu'un député soit classé. */
export const SEUIL_POIDS_CLASSES = 50;

/**
 * Poids en dixièmes de % du total des thèmes retenus, arrondis comme la vue
 * (`ROUND(poids × 100 ÷ total, 1)`). En entiers, les sommes restent exactes.
 */
export function normaliserPoids(poids: PoidsThemes): Map<string, number> {
    const retenus = Object.entries(poids).filter(([, p]) => Number.isFinite(p) && p > 0);
    const total = retenus.reduce((somme, [, p]) => somme + p, 0);
    // + 1e-9 : un .5 exact que la division flottante aurait rendu en .4999…
    return new Map(retenus.map(([theme, p]) => [theme, Math.round((p * 1000) / total + 1e-9)]));
}

type Cumul = { groupeUid: string | null; dixiemesClasses: number; somme: number };

/**
 * Score global de chaque député ayant au moins un thème retenu :
 *   - moyenne pondérée de ses percentiles sur les thèmes où il est classé
 *     (le poids d'un thème non classé est redistribué) ;
 *   - classé si ces thèmes couvrent au moins `SEUIL_POIDS_CLASSES` % du poids ;
 *   - score : part des classés dont la moyenne est strictement inférieure,
 *     sur 100, arrondie à l'entier inférieur ; rang 1 = meilleure moyenne,
 *     ex æquo au même rang.
 * Les percentiles par thème ne dépendent pas des poids : ils viennent de la vue.
 */
export function calculerScoresDeputes(percentiles: readonly PercentileTheme[], poids: PoidsThemes): ScorePersonnaliseDepute[] {
    const dixiemes = normaliserPoids(poids);
    const cumuls = new Map<string, Cumul>();
    for (const ligne of percentiles) {
        const poidsTheme = dixiemes.get(ligne.theme);
        if (poidsTheme === undefined) continue;
        const cumul = cumuls.get(ligne.acteurUid) ?? { groupeUid: ligne.groupeUid, dixiemesClasses: 0, somme: 0 };
        if (ligne.percentile !== null) {
            cumul.dixiemesClasses += poidsTheme;
            cumul.somme += poidsTheme * ligne.percentile;
        }
        cumuls.set(ligne.acteurUid, cumul);
    }

    const deputes = [...cumuls].map(([acteurUid, c]) => ({
        acteurUid,
        groupeUid: c.groupeUid,
        poidsClasses: c.dixiemesClasses / 10,
        moyenne: c.dixiemesClasses > 0 ? c.somme / c.dixiemesClasses : null,
        classe: c.dixiemesClasses >= SEUIL_POIDS_CLASSES * 10,
    }));

    const moyennesClasses = deputes.flatMap((d) => (d.classe && d.moyenne !== null ? [d.moyenne] : []));
    const rangs = rankWithTies(moyennesClasses);
    const effectif = moyennesClasses.length;

    let i = 0;
    return deputes.map(({ classe, ...d }) => {
        if (!classe || d.moyenne === null) return { ...d, score: null, rang: null, effectif: null };
        const { below, rank } = rangs[i++] ?? { below: 0, rank: 1 };
        return { ...d, score: Math.floor((below * 100) / Math.max(effectif - 1, 1)), rang: rank, effectif };
    });
}
