// POC « profil de député » : score, axes, rangs et succès.
//
// Ces règles sont calculées ici, à chaque affichage, pour pouvoir itérer sur le
// POC. Si la page est retenue, elles iront dans deputydex-data (une vue par
// législature) et ce fichier ne fera plus que lire le résultat : voir
// CLAUDE.md, « A repository query on an agg_* view should be a lookup ».
// Les seuils sont provisoires (calibrés sur quelques députés de la 17e).

import { DeputeVoteStatsDTO } from "@/app/domains/deputes/dto/depute-vote-stats.dto";
import { DeputeAmendementStatsDTO } from "@/app/domains/deputes/dto/depute-amendement-stats.dto";
import { DeputeDossierContributionDTO } from "@/app/domains/deputes/dto/depute-dossier-contribution.dto";
import { DeputeIndicateursDTO } from "@/app/domains/presence/dto/depute-indicateurs.dto";
import { dansLaTete } from "@/app/_shared/utils/percentile";

export type DeputeProfilInput = {
    voteStats: DeputeVoteStatsDTO | null;
    amendementStats: DeputeAmendementStatsDTO | null;
    contributions: DeputeDossierContributionDTO[];
    legislatures: number[];
    /**
     * Indicateurs de séance du député et de tous ceux de la législature : les
     * badges de rang le situent parmi eux (seuil relatif, valable pour
     * n'importe quelle législature).
     */
    seance: { depute: DeputeIndicateursDTO | null; legislature: DeputeIndicateursDTO[] };
};

/** Badges de rang : obtenus par les 10 % de députés en tête de la législature. */
export const PART_TETE = 0.1;

const enTete = (
    seance: DeputeProfilInput['seance'],
    lire: (d: DeputeIndicateursDTO) => number | null,
) => {
    const valeurs = seance.legislature.map(lire).filter((v): v is number => v != null);
    return dansLaTete(seance.depute ? lire(seance.depute) : null, valeurs, PART_TETE);
};

export type ProfilAxisId = 'assiduite' | 'cohesion' | 'amendements' | 'efficacite' | 'dossiers' | 'experience';

export type ProfilAxis = {
    id: ProfilAxisId;
    label: string;
    /** 0 à 100, `null` sans donnée */
    score: number | null;
    /** Chiffre réel derrière le score, ex. « 921 votes » */
    detail: string;
    /** Comment le score est calculé (bulle « i ») */
    method: string;
};

export type ProfilTier = 'commun' | 'peu-commun' | 'rare' | 'epique' | 'legendaire';

export type ProfilAchievementId =
    | 'pilier' | 'frondeur' | 'fidele' | 'efficace' | 'plume' | 'veteran' | 'rouage' | 'rapporteur'
    | 'tribun' | 'interpellateur';

export type ProfilAchievement = {
    id: ProfilAchievementId;
    label: string;
    rule: string;
    earned: boolean;
};

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

/** Échelle logarithmique : `n` = `max` donne 100 (les volumes vont de 0 à plusieurs centaines). */
export const logScore = (n: number, max: number) => clamp((100 * Math.log10(1 + n)) / Math.log10(1 + max));

const fmt = (n: number) => n.toLocaleString('fr-FR');

export const countRapporteurRoles = (contributions: DeputeDossierContributionDTO[]) =>
    contributions.reduce((sum, c) => sum + c.rapporteurs.length, 0);

export function computeProfilAxes({ voteStats, amendementStats, contributions, legislatures }: DeputeProfilInput): ProfilAxis[] {
    const rapporteurRoles = countRapporteurRoles(contributions);
    const auteur = contributions.filter((c) => c.isAuteurTexte).length;

    return [
        {
            id: 'assiduite',
            label: 'Assiduité',
            score: voteStats ? clamp(voteStats.totalVotes / 30) : null,
            detail: voteStats ? `${fmt(voteStats.totalVotes)} votes` : 'Aucun vote',
            method: '100 à partir de 3 000 votes sur la législature.',
        },
        {
            id: 'cohesion',
            label: 'Cohésion',
            score: voteStats?.tauxFidelite ?? null,
            detail: voteStats?.tauxFidelite != null ? `${voteStats.tauxFidelite} % avec son groupe` : 'Pas de groupe',
            method: 'Part des votes conformes à la position majoritaire de son groupe.',
        },
        {
            id: 'amendements',
            label: 'Amendements',
            score: amendementStats ? logScore(amendementStats.totalDepose, 300) : null,
            detail: amendementStats ? `${fmt(amendementStats.totalDepose)} déposés` : 'Aucun amendement',
            method: 'Nombre d’amendements déposés, sur une échelle logarithmique (300 = 100).',
        },
        {
            id: 'efficacite',
            label: 'Efficacité',
            score: amendementStats && amendementStats.totalDepose > 0 ? clamp(amendementStats.tauxAdoption * 2) : null,
            detail: amendementStats && amendementStats.totalDepose > 0
                ? `${amendementStats.tauxAdoption} % adoptés (${fmt(amendementStats.totalAdopte)})`
                : 'Aucun amendement',
            method: 'Taux d’adoption de ses amendements, ×2 (50 % adoptés = 100).',
        },
        {
            id: 'dossiers',
            label: 'Travail législatif',
            score: contributions.length > 0
                ? clamp(logScore(contributions.length, 300) + 10 * rapporteurRoles + 5 * auteur)
                : null,
            detail: `${fmt(contributions.length)} dossiers · ${rapporteurRoles} rapport${rapporteurRoles > 1 ? 's' : ''}`,
            method: 'Dossiers auxquels il a contribué (échelle logarithmique), +10 par rôle de rapporteur, +5 par texte dont il est l’auteur.',
        },
        {
            id: 'experience',
            label: 'Expérience',
            score: legislatures.length > 0 ? clamp(legislatures.length * 25) : null,
            detail: `${legislatures.length} législature${legislatures.length > 1 ? 's' : ''}`,
            method: '25 par législature où il a siégé (4 et plus = 100).',
        },
    ];
}

/** Score de profil : moyenne des axes renseignés, `null` si aucun. */
export function computeProfilScore(axes: ProfilAxis[]): number | null {
    const scores = axes.map((a) => a.score).filter((s): s is number => s !== null);
    if (scores.length === 0) return null;
    return clamp(scores.reduce((a, b) => a + b, 0) / scores.length);
}

export function profilTier(score: number | null): ProfilTier {
    if (score === null || score < 40) return 'commun';
    if (score < 60) return 'peu-commun';
    if (score < 75) return 'rare';
    if (score < 90) return 'epique';
    return 'legendaire';
}

export const PROFIL_TIER_LABELS: Record<ProfilTier, string> = {
    commun: 'Commun',
    'peu-commun': 'Peu commun',
    rare: 'Rare',
    epique: 'Épique',
    legendaire: 'Légendaire',
};

/** Axes notés, du meilleur au moins bon (ordre stable à score égal). */
export function sortAxesByScore(axes: ProfilAxis[]): ProfilAxis[] {
    return axes.filter((a) => a.score !== null).sort((a, b) => (b.score as number) - (a.score as number));
}

export function computeProfilAchievements({ voteStats, amendementStats, contributions, legislatures, seance }: DeputeProfilInput): ProfilAchievement[] {
    const tete = `Parmi les ${Math.round(PART_TETE * 100)} % de députés qui`;
    return [
        {
            id: 'pilier', label: "Pilier de l'hémicycle",
            rule: 'A voté sur au moins 2 000 scrutins de la législature.',
            earned: (voteStats?.totalVotes ?? 0) >= 2000,
        },
        {
            id: 'frondeur', label: 'Frondeur',
            rule: 'A voté contre la position majoritaire de son groupe sur au moins 50 scrutins.',
            earned: (voteStats?.rebelVotesCount ?? 0) >= 50,
        },
        {
            id: 'fidele', label: 'Fidèle au groupe',
            rule: 'A suivi la position majoritaire de son groupe dans au moins 98 % de ses votes.',
            earned: (voteStats?.tauxFidelite ?? 0) >= 98,
        },
        {
            id: 'efficace', label: 'Amendements qui passent',
            rule: 'Au moins 10 amendements adoptés, et 30 % de ses amendements adoptés.',
            earned: (amendementStats?.totalAdopte ?? 0) >= 10 && (amendementStats?.tauxAdoption ?? 0) >= 30,
        },
        {
            id: 'plume', label: 'Plume législative',
            rule: 'A déposé au moins 100 amendements.',
            earned: (amendementStats?.totalDepose ?? 0) >= 100,
        },
        {
            id: 'veteran', label: 'Vétéran',
            rule: 'A siégé dans au moins 3 législatures.',
            earned: legislatures.length >= 3,
        },
        {
            id: 'rouage', label: 'Rouage',
            rule: 'A contribué à au moins 200 dossiers (amendements, cosignatures, rapports…).',
            earned: contributions.length >= 200,
        },
        {
            id: 'rapporteur', label: 'Rapporteur',
            rule: 'A été rapporteur sur au moins un dossier.',
            earned: countRapporteurRoles(contributions) >= 1,
        },
        {
            id: 'tribun', label: 'Tribun',
            rule: `${tete} prennent le plus la parole en séance sur la législature.`,
            earned: enTete(seance, (d) => d.prisesDeParole),
        },
        {
            id: 'interpellateur', label: 'Interpellateur',
            rule: `${tete} interrompent le plus les débats en séance sur la législature.`,
            earned: enTete(seance, (d) => d.interruptions),
        },
    ];
}

/** Dossiers mis en avant : rapporteur et auteur d'abord, puis le plus d'amendements déposés. */
export function sortHighlightedContributions(contributions: DeputeDossierContributionDTO[]): DeputeDossierContributionDTO[] {
    const weight = (c: DeputeDossierContributionDTO) =>
        (c.rapporteurs.length > 0 ? 2 : 0) + (c.isAuteurTexte ? 1 : 0);
    return [...contributions].sort((a, b) => weight(b) - weight(a) || b.nbDeposes - a.nbDeposes);
}
