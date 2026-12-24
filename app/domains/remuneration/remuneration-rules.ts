import { DeputeRemunerationLigneDTO, GroupeRemunerationDTO } from "@/app/domains/remuneration/dto/remuneration.dto";

/**
 * Retenue sur l'indemnité de fonction pour participation insuffisante aux
 * scrutins publics solennels d'une session (Règlement de l'AN, art. 159) :
 * un tiers sous 2/3 de participation, deux tiers sous la moitié.
 */
export type PalierRetenue = "aucune" | "tiers" | "deux_tiers";

/** Palier d'après la fraction retenue (0, 1/3 ou 2/3) calculée par deputydex-data. */
export function palierRetenue(fraction: number): PalierRetenue {
    if (fraction >= 0.5) return "deux_tiers";
    if (fraction > 0) return "tiers";
    return "aucune";
}

const PALIER_LABELS: Record<PalierRetenue, string> = {
    aucune: "Aucune",
    tiers: "1/3 de l'indemnité de fonction",
    deux_tiers: "2/3 de l'indemnité de fonction",
};

export function palierRetenueLabel(palier: PalierRetenue): string {
    return PALIER_LABELS[palier];
}

/** Seuils de l'art. 159 : moins de 2/3 des votes solennels → un tiers ; moins de la moitié → deux tiers. */
export const SEUIL_RETENUE_TIERS = 2 / 3;
export const SEUIL_RETENUE_DEUX_TIERS = 1 / 2;

/**
 * Nombre de votes à atteindre sur une session de `votes` scrutins solennels :
 * `sansRetenue` votes ou plus → pas de retenue ; à partir de `retenueTiers`
 * (et sous `sansRetenue`) → un tiers ; en dessous → deux tiers. « Moins de »
 * est strict : exactement 2/3 ou la moitié ne déclenchent pas le palier.
 */
export function seuilsParticipation(votes: number): { sansRetenue: number; retenueTiers: number } {
    return {
        sansRetenue: Math.ceil(votes * SEUIL_RETENUE_TIERS),
        retenueTiers: Math.ceil(votes * SEUIL_RETENUE_DEUX_TIERS),
    };
}

/** Palier qu'entraînent `participations` votes sur `votes` scrutins solennels où le député pouvait voter. */
export function palierSelonParticipation(participations: number, votes: number): PalierRetenue {
    const { sansRetenue, retenueTiers } = seuilsParticipation(votes);
    if (participations >= sansRetenue) return "aucune";
    return participations >= retenueTiers ? "tiers" : "deux_tiers";
}

/** Marge (en votes au-dessus du seuil des 2/3) sous laquelle un député est « juste au-dessus ». */
export const MARGE_JUSTE_AU_DESSUS = 2;

/**
 * Position d'un député sur une session par rapport au seuil des 2/3 :
 * `retenue` en dessous ; `juste` de 0 à `MARGE_JUSTE_AU_DESSUS` votes
 * au-dessus (pile au seuil compris) ; `confortable` au-delà.
 */
export type ZoneSeuil = "retenue" | "juste" | "confortable";

export function zoneSeuil(participations: number, votes: number): ZoneSeuil {
    const ecart = participations - seuilsParticipation(votes).sansRetenue;
    if (ecart < 0) return "retenue";
    return ecart <= MARGE_JUSTE_AU_DESSUS ? "juste" : "confortable";
}

/** Députés du mieux au moins bien payé (moyenne mensuelle sur la législature), puis par nom. */
export function sortDeputesRemuneration(lignes: DeputeRemunerationLigneDTO[]): DeputeRemunerationLigneDTO[] {
    return [...lignes].sort((a, b) => b.brutMensuelMoyen - a.brutMensuelMoyen || a.nom.localeCompare(b.nom, "fr"));
}

/** Groupes du mieux au moins bien payé (moyenne mensuelle d'un député du groupe). */
export function sortGroupesRemuneration(groupes: GroupeRemunerationDTO[]): GroupeRemunerationDTO[] {
    return [...groupes].sort((a, b) => b.brutMensuelMoyen - a.brutMensuelMoyen || a.groupeCode.localeCompare(b.groupeCode, "fr"));
}
