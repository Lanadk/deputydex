import { rankWithTies } from "@/app/_shared/utils/rank";

/**
 * Score global d'un groupe à partir des scores (personnalisés ou non) de ses
 * membres. Même règle que `agg_groupes_score` (deputydex-data) : les deux
 * doivent rester alignées (`npx tsx scripts/check-score-personnalise.ts`).
 */

/** Score global d'un député, rattaché à son groupe principal. Score null : non classé. */
export type ScoreMembre = { groupeUid: string | null; score: number | null };

export type ScorePersonnaliseGroupe = {
    groupeUid: string;
    /** Médiane des scores de ses membres classés, arrondie à l'entier inférieur ; null s'il n'en a aucun. */
    score: number | null;
    /** Null (comme effectif) : groupe non classé. */
    rang: number | null;
    effectif: number | null;
    /** Membres classés. */
    nbDeputes: number;
};

/** Membres minimum pour être classé : seuil de constitution d'un groupe à l'Assemblée. */
export const SEUIL_MEMBRES_CLASSEMENT = 15;

/** Médiane façon `PERCENTILE_CONT(0.5)` : moyenne des deux valeurs centrales si leur nombre est pair. */
export function mediane(valeurs: readonly number[]): number | null {
    const triees = [...valeurs].sort((a, b) => a - b);
    const milieu = triees.length >> 1;
    const haute = triees[milieu];
    if (haute === undefined) return null;
    if (triees.length % 2 === 1) return haute;
    return ((triees[milieu - 1] ?? haute) + haute) / 2;
}

/**
 * Score de chaque groupe ayant des membres. `membres` : députés des groupes
 * référencés seulement (hors non-inscrits et groupes TBD), le filtre revient
 * à l'appelant. Classés : groupes d'au moins `SEUIL_MEMBRES_CLASSEMENT`
 * membres (classés ou non) avec un score ; rang 1 = médiane la plus haute,
 * ex æquo au même rang.
 */
export function calculerScoresGroupes(membres: readonly ScoreMembre[]): ScorePersonnaliseGroupe[] {
    const parGroupe = new Map<string, { scores: number[]; nbMembres: number }>();
    for (const { groupeUid, score } of membres) {
        if (groupeUid === null) continue;
        const groupe = parGroupe.get(groupeUid) ?? { scores: [], nbMembres: 0 };
        groupe.nbMembres++;
        if (score !== null) groupe.scores.push(score);
        parGroupe.set(groupeUid, groupe);
    }

    const groupes = [...parGroupe].map(([groupeUid, g]) => {
        const med = mediane(g.scores);
        return { groupeUid, mediane: med, nbDeputes: g.scores.length, classe: med !== null && g.nbMembres >= SEUIL_MEMBRES_CLASSEMENT };
    });

    const medianesClassees = groupes.flatMap((g) => (g.classe && g.mediane !== null ? [g.mediane] : []));
    const rangs = rankWithTies(medianesClassees);
    const effectif = medianesClassees.length;

    let i = 0;
    return groupes.map(({ groupeUid, mediane: med, nbDeputes, classe }) => ({
        groupeUid,
        score: med === null ? null : Math.floor(med),
        rang: classe ? (rangs[i++]?.rank ?? null) : null,
        effectif: classe ? effectif : null,
        nbDeputes,
    }));
}
