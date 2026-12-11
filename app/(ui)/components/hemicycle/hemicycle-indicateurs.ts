import { DeputesCardDTO } from "@/app/domains/deputes/dto/deputes-card.dto";
import { DeputeIndicateursDTO } from "@/app/domains/presence/dto/depute-indicateurs.dto";
import { HemicycleGroupe, HemicyclePerchoir } from "@/app/(ui)/_shared/adapter/hemicycle.adapter";
import { HemicycleSeat } from "@/app/(ui)/components/hemicycle/hemicycle-seats";
import { formatNombreFr } from "@/app/_shared/utils/number";
import { DeputeRemunerationLigneDTO } from "@/app/domains/remuneration/dto/remuneration.dto";

const formatEuros = (montant: number) => `${formatNombreFr(montant, { max: 0 })} €`;

/**
 * Coloration des sièges de l'hémicycle par un indicateur agrégé par député,
 * rangé dans un thème (Présence : total, séance, commission, scrutins).
 * Ajouter un indicateur = une entrée dans son thème ; un nouveau thème = une
 * entrée de `THEMES_HEMICYCLE`. Les seuils de couleur sont les quartiles des
 * valeurs affichées, calculés à la volée (rien n'est propre à un indicateur ni
 * à une législature).
 */
/** Données chargées pour un thème (une requête par source et par législature). */
export type SourceIndicateurs = "presence" | "remuneration";

/** Ce qu'on sait d'un député, toutes sources chargées confondues. */
export type IndicateursDepute = Partial<DeputeIndicateursDTO> & { remuneration?: DeputeRemunerationLigneDTO };

export type IndicateurHemicycle = {
    id: string;
    /** Libellé du bouton de choix, dans son thème (ex. « Séance »). */
    label: string;
    /** Libellé complet, dans l'info-bulle et la légende (ex. « Présence en séance »). */
    libelle: string;
    /** Valeur qui colore et ordonne les sièges. */
    lire: (indicateurs: IndicateursDepute) => number | null;
    /** Valeur dans l'info-bulle (défaut : le taux lu, en %). */
    afficher?: (indicateurs: IndicateursDepute, valeur: number) => string;
    /** Seuils des tranches (défaut : quartiles des valeurs affichées). */
    seuils?: (valeurs: number[]) => Quartiles | null;
    /** Libellé des bornes de chaque tranche (défaut : `bornesTranches`). */
    bornes?: (q: Quartiles) => Record<RangTranche, string>;
    /** Nom de chaque tranche (défaut : quarts). */
    nomsTranches?: Record<RangTranche, string>;
    /** Note sous l'échelle (défaut : explication des quartiles de présence). */
    note?: string;
    /** La présidence de l'Assemblée a sa propre couleur, hors tranches (défaut : oui). */
    presidenceHorsIndicateur?: boolean;
};

export type ThemeHemicycle = {
    id: string;
    label: string;
    source: SourceIndicateurs;
    indicateurs: [IndicateurHemicycle, ...IndicateurHemicycle[]];
};

/**
 * Rémunération : coloration par l'écart à l'indemnité parlementaire (fonction
 * rémunérée au-dessus, retenues en dessous), pas par quartiles — la plupart des
 * députés touchent exactement l'indemnité, les quartiles seraient confondus.
 * Tranches : au-dessus (vert), indemnité complète (jaune), retenue sous la
 * médiane des retenues (orange), au-delà (rouge).
 */
export function seuilsEcart(valeurs: number[]): Quartiles | null {
    if (valeurs.length === 0) return null;
    const retenues = valeurs.filter((v) => v < -0.005).sort((a, b) => a - b);
    const q1 = retenues.length > 0 ? percentile(retenues, 0.5) : -0.01;
    return { q1: Math.min(q1, -0.01), mediane: -0.005, q3: 0.005 };
}

const NOMS_TRANCHES_REMUNERATION: Record<RangTranche, string> = {
    3: "Fonction rémunérée",
    2: "Indemnité complète",
    1: "Retenue modérée",
    0: "Retenue forte",
};

const brutMoyen = (d: IndicateursDepute) => d.remuneration?.brutMensuelMoyen ?? null;

export const THEMES_HEMICYCLE: [ThemeHemicycle, ...ThemeHemicycle[]] = [
    {
        id: "presence",
        label: "Présence",
        source: "presence",
        indicateurs: [
            { id: "presence-total", label: "Total", libelle: "Taux de présence", lire: (d) => d.tauxPresence ?? null },
            { id: "presence-seance", label: "Séance", libelle: "Présence en séance", lire: (d) => d.tauxPresenceSeance ?? null },
            { id: "presence-commission", label: "Commission", libelle: "Présence en commission", lire: (d) => d.tauxPresenceCommission ?? null },
            { id: "presence-scrutins", label: "Scrutins", libelle: "Participation aux scrutins", lire: (d) => d.tauxParticipationScrutins ?? null },
        ],
    },
    {
        id: "remuneration",
        label: "Rémunération",
        source: "remuneration",
        indicateurs: [
            {
                id: "remuneration-brut-moyen",
                label: "Brut mensuel moyen",
                libelle: "Brut mensuel moyen estimé",
                lire: (d) => d.remuneration?.ecartMensuelMoyen ?? null,
                afficher: (d) => {
                    const r = d.remuneration;
                    if (!r) return "pas de donnée";
                    const detail = r.fonctions.length > 0 ? ` · ${r.fonctions.join(", ")}` : r.retenuesTotal > 0 ? ` · retenues : ${formatEuros(r.retenuesTotal)}` : "";
                    return `${formatEuros(brutMoyen(d) ?? 0)}${detail}`;
                },
                seuils: seuilsEcart,
                bornes: (q) => ({
                    3: "Au-dessus de l'indemnité",
                    2: "Indemnité parlementaire",
                    1: `Retenue < ${formatEuros(-q.q1)} / mois`,
                    0: `Retenue ≥ ${formatEuros(-q.q1)} / mois`,
                }),
                nomsTranches: NOMS_TRANCHES_REMUNERATION,
                note:
                    "Estimation à partir du barème de l'indemnité parlementaire, des fonctions rémunérées et des retenues pour " +
                    "absence aux votes solennels (art. 159), en moyenne sur la législature. Vert : fonction rémunérée en plus. " +
                    "Retenue : un tiers de l'indemnité de fonction sous 2/3 des votes solennels d'une session, deux tiers sous " +
                    "la moitié. La limite orange / rouge n'est pas un seuil du Règlement : c'est la médiane des retenues " +
                    "moyennes, qui partage les députés pénalisés en deux moitiés. Survole un siège pour voir le député et son " +
                    "brut mensuel moyen.",
                presidenceHorsIndicateur: false,
            },
        ],
    },
];

export const INDICATEURS_HEMICYCLE: IndicateurHemicycle[] = THEMES_HEMICYCLE.flatMap((t) => t.indicateurs);

/** Thème d'un indicateur (le premier thème à défaut). */
export function themeDe(indicateurId: string): ThemeHemicycle {
    return THEMES_HEMICYCLE.find((t) => t.indicateurs.some((i) => i.id === indicateurId)) ?? THEMES_HEMICYCLE[0];
}

/** En dessous, le taux repose sur trop peu de jours : siège hachuré, mention dans l'info-bulle. */
export const SEUIL_JOURS_FIABLES = 30;

export type Quartiles = { q1: number; mediane: number; q3: number };

/** Interpolation linéaire, comme `percentile_cont` de Postgres. `tries` : croissant, non vide. */
function percentile(tries: number[], p: number): number {
    const pos = (tries.length - 1) * p;
    const bas = Math.floor(pos);
    const haut = Math.ceil(pos);
    const valeurBas = tries[bas] ?? 0;
    return valeurBas + ((tries[haut] ?? valeurBas) - valeurBas) * (pos - bas);
}

export function quartiles(valeurs: number[]): Quartiles | null {
    if (valeurs.length === 0) return null;
    const tries = [...valeurs].sort((a, b) => a - b);
    return { q1: percentile(tries, 0.25), mediane: percentile(tries, 0.5), q3: percentile(tries, 0.75) };
}

/** 3 = quart le plus élevé, 0 = quart le plus bas. */
export type RangTranche = 0 | 1 | 2 | 3;
export const RANGS_TRANCHES: RangTranche[] = [3, 2, 1, 0];

export function trancheDe(valeur: number, q: Quartiles): RangTranche {
    if (valeur >= q.q3) return 3;
    if (valeur >= q.mediane) return 2;
    if (valeur >= q.q1) return 1;
    return 0;
}

export const COULEURS_TRANCHES: Record<RangTranche, string> = {
    3: "var(--hemicycle-tranche-3)",
    2: "var(--hemicycle-tranche-2)",
    1: "var(--hemicycle-tranche-1)",
    0: "var(--hemicycle-tranche-0)",
};
export const COULEUR_SANS_DONNEE = "var(--hemicycle-sans-donnee)";
/** Siège hors indicateur (présidence de l'Assemblée) : neutre, distinct du gris « pas de donnée ». */
export const COULEUR_HORS_INDICATEUR = "var(--p1-steel-2)";

export const NOMS_TRANCHES: Record<RangTranche, string> = {
    3: "Quart le plus élevé",
    2: "2ᵉ quart",
    1: "3ᵉ quart",
    0: "Quart le plus bas",
};

export function formatTaux(valeur: number): string {
    return `${formatNombreFr(valeur, { min: 1, max: 1 })} %`;
}

export function bornesTranches(q: Quartiles): Record<RangTranche, string> {
    return {
        3: `≥ ${formatTaux(q.q3)}`,
        2: `${formatTaux(q.mediane)} – ${formatTaux(q.q3)}`,
        1: `${formatTaux(q.q1)} – ${formatTaux(q.mediane)}`,
        0: `< ${formatTaux(q.q1)}`,
    };
}

const parNom = (a: DeputesCardDTO, b: DeputesCardDTO) => a.deputeFullName.localeCompare(b.deputeFullName, "fr");

/**
 * Ordre des membres dans les sièges du groupe : par valeur décroissante
 * (sans valeur en dernier) quand un indicateur est choisi, ce qui dessine un
 * dégradé dans chaque bloc ; par nom sinon.
 */
function ordonner(membres: DeputesCardDTO[], valeur?: (uid: string) => number | null): DeputesCardDTO[] {
    if (!valeur) return [...membres].sort(parNom);
    return [...membres].sort((a, b) => {
        const va = valeur(a.deputeUID);
        const vb = valeur(b.deputeUID);
        if (va == null || vb == null) return va == null ? (vb == null ? parNom(a, b) : 1) : -1;
        return vb - va || parNom(a, b);
    });
}

/**
 * Concordance siège ↔ député : le siège de rang r d'un groupe reçoit son r-ième
 * membre (voir `ordonner`) ; le perchoir reçoit la présidence, retirée des
 * membres de son groupe. Clé : `seat.index`.
 */
export function assignerDeputes(
    seats: HemicycleSeat[],
    groupes: HemicycleGroupe[],
    perchoir: HemicyclePerchoir | null,
    valeur?: (uid: string) => number | null
): Map<number, DeputesCardDTO> {
    const auPerchoir = perchoir && seats.some((s) => s.perchoir) ? perchoir.carte.deputeUID : null;
    const membresParGroupe = new Map(
        groupes.map((g) => [g.code, ordonner(g.membres.filter((m) => m.deputeUID !== auPerchoir), valeur)])
    );

    const assignation = new Map<number, DeputesCardDTO>();
    for (const seat of seats) {
        const depute = seat.perchoir ? perchoir?.carte : membresParGroupe.get(seat.groupeCode)?.[seat.rank];
        if (depute) assignation.set(seat.index, depute);
    }
    return assignation;
}

export type HabillageSiege = {
    /** Couleur imposée (sinon celle du groupe). */
    background?: string;
    /** Info-bulle native : député, groupe, valeur. */
    title: string;
    /** Taux calculé sur moins de `SEUIL_JOURS_FIABLES` jours attendus. */
    peuFiable?: boolean;
};

export type EchelleHemicycle = {
    quartiles: Quartiles;
    comptes: Record<RangTranche, number>;
    sansDonnee: number;
    peuFiables: number;
};

/**
 * Habillage de chaque siège occupé. Sans indicateur (ou indicateurs non
 * chargés) : nom et groupe seulement, couleur du groupe. Avec : couleur de la
 * tranche de quartile, les quartiles étant ceux des députés affichés.
 *
 * La présidence de l'Assemblée (`perchoirUid`) est hors indicateur : elle
 * préside les séances au lieu d'y siéger et d'y voter comme les autres, sa
 * présence et sa participation ne se comparent pas aux leurs. Son siège prend
 * une couleur neutre (`COULEUR_HORS_INDICATEUR`), et elle ne compte ni dans
 * les quartiles ni dans la légende.
 */
export function habillerSieges(
    assignation: Map<number, DeputesCardDTO>,
    groupes: HemicycleGroupe[],
    indicateur: IndicateurHemicycle | null,
    indicateurs: Map<string, IndicateursDepute> | null,
    perchoirUid: string | null = null
): { habillage: Map<number, HabillageSiege>; echelle: EchelleHemicycle | null } {
    const sigles = new Map(groupes.map((g) => [g.code, g.shortLabel]));
    const identite = (d: DeputesCardDTO) => `${d.deputeFullName} · ${sigles.get(d.deputeGroupeCode) ?? d.deputeGroupeCode}`;
    const habillage = new Map<number, HabillageSiege>();

    if (!indicateur || !indicateurs) {
        assignation.forEach((d, index) => habillage.set(index, { title: identite(d) }));
        return { habillage, echelle: null };
    }

    const lire = (d: DeputesCardDTO) => {
        const ligne = indicateurs.get(d.deputeUID);
        return { ligne, valeur: ligne ? indicateur.lire(ligne) : null, jours: ligne?.joursAttendus ?? null };
    };
    const horsIndicateur = indicateur.presidenceHorsIndicateur === false ? null : perchoirUid;
    const comparables = [...assignation].filter(([, d]) => d.deputeUID !== horsIndicateur);
    const q = (indicateur.seuils ?? quartiles)(comparables.map(([, d]) => lire(d).valeur).filter((v): v is number => v != null));
    const comptes: Record<RangTranche, number> = { 0: 0, 1: 0, 2: 0, 3: 0 };
    let sansDonnee = 0;
    let peuFiables = 0;

    assignation.forEach((d, index) => {
        if (d.deputeUID === horsIndicateur) habillage.set(index, { background: COULEUR_HORS_INDICATEUR, title: identite(d) });
    });

    comparables.forEach(([index, d]) => {
        const { ligne, valeur, jours } = lire(d);
        if (valeur == null || !q) {
            sansDonnee++;
            habillage.set(index, { background: COULEUR_SANS_DONNEE, title: `${identite(d)}\n${indicateur.libelle} : pas de donnée` });
            return;
        }
        const rang = trancheDe(valeur, q);
        const peuFiable = jours != null && jours < SEUIL_JOURS_FIABLES;
        comptes[rang]++;
        if (peuFiable) peuFiables++;
        const surJours = jours != null ? ` (sur ${jours} jours attendus)` : "";
        const texte = indicateur.afficher && ligne ? indicateur.afficher(ligne, valeur) : `${formatTaux(valeur)}${surJours}`;
        habillage.set(index, {
            background: COULEURS_TRANCHES[rang],
            title: `${identite(d)}\n${indicateur.libelle} : ${texte}`,
            peuFiable,
        });
    });

    return { habillage, echelle: q ? { quartiles: q, comptes, sansDonnee, peuFiables } : null };
}

/** Majorité absolue des sièges pourvus. */
export function majoriteAbsolue(total: number): number {
    return Math.floor(total / 2) + 1;
}
