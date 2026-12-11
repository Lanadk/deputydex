import {
    GroupeListItemRow,
    GroupeStatCohesionEvolutionTousRow,
    GroupeStatCohesionParGroupeRow,
    GroupeStatCohesionPointEntity,
    GroupeStatCumulMandatsParGroupeRow,
    GroupeStatEffectifRow,
    GroupeStatExpressionVoteRow,
    GroupeStatParticipationEvolutionPointEntity,
    GroupeStatParticipationEvolutionTousRow,
    GroupeStatParticipationRow,
    GroupeStatPariteEntity,
    GroupeStatPositionVoteRow,
} from "@/app/domains/groupes/entities/groupe-stats-catalog.entity";
import {
    GroupeListDTO,
    GroupeStatCohesionDTO,
    GroupeStatCohesionEvolutionTousDTO,
    GroupeStatCohesionLegislatureDTO,
    GroupeStatCumulMandatsDTO,
    GroupeStatEffectifsDTO,
    GroupeStatExpressionVotesDTO,
    GroupeStatParticipationDTO,
    GroupeStatParticipationEvolutionDTO,
    GroupeStatParticipationEvolutionTousDTO,
    GroupeStatPariteDTO,
    GroupeStatPositionsVoteDTO,
} from "@/app/domains/groupes/dto/groupe-stats-catalog.dto";

/** Ordre d'affichage fixe des positions, indépendant de l'ordre renvoyé par la vue SQL. */
const POSITION_LABELS: Record<string, string> = {
    pour: "Pour",
    contre: "Contre",
    abstention: "Abstention",
};

export function mapGroupeStatPariteToDTO(entity: GroupeStatPariteEntity): GroupeStatPariteDTO {
    if (!entity) return { items: [] };

    return {
        items: [
            { label: "Hommes", value: entity.nb_hommes },
            { label: "Femmes", value: entity.nb_femmes },
        ],
    };
}

export function mapGroupeStatEffectifsToDTO(rows: GroupeStatEffectifRow[]): GroupeStatEffectifsDTO {
    return {
        items: rows.map((row) => ({
            label: row.groupe_label ?? row.groupe_code,
            value: row.nb_acteurs,
        })),
    };
}

/** Échelle 0-1 de la vue source → sur 100, arrondi à 1 décimale (null → 0). */
function surCentUneDecimale(value: number | null): number {
    return value != null ? Math.round(value * 1000) / 10 : 0;
}

/** Part des votes alignés sur la position majoritaire du groupe, mois par mois, en %. */
export function mapGroupeStatCohesionToDTO(rows: GroupeStatCohesionPointEntity[]): GroupeStatCohesionDTO {
    return {
        points: rows.map((row) => ({
            label: row.mois.toISOString().slice(0, 7),
            value: surCentUneDecimale(row.taux_alignement),
        })),
    };
}

/** Un item par groupe (label = CODE, même convention que `mapGroupeStatParticipationToDTO`) — part des votes alignés, en %, arrondie à 1 décimale. */
export function mapGroupeStatCohesionLegislatureToDTO(rows: GroupeStatCohesionParGroupeRow[]): GroupeStatCohesionLegislatureDTO {
    return {
        items: rows.map((row) => ({
            label: row.groupe_code,
            value: surCentUneDecimale(row.taux_alignement),
        })),
    };
}

/** Même lignes que `mapGroupeStatCohesionLegislatureToDTO`, mais l'indice de Hix (sur 100, 1 décimale) au lieu de la part des votes alignés. */
export function mapGroupeStatCohesionHixLegislatureToDTO(rows: GroupeStatCohesionParGroupeRow[]): GroupeStatCohesionLegislatureDTO {
    return {
        items: rows.map((row) => ({
            label: row.groupe_code,
            value: surCentUneDecimale(row.taux_cohesion),
        })),
    };
}

/** Une série par groupe (nom = CODE), un item par mois — même principe que `mapGroupeStatParticipationEvolutionTousToDTO`, part des votes alignés en %. */
export function mapGroupeStatCohesionEvolutionTousToDTO(rows: GroupeStatCohesionEvolutionTousRow[]): GroupeStatCohesionEvolutionTousDTO {
    const byGroupe = new Map<string, { name: string; items: { label: string; value: number }[] }>();

    for (const row of rows) {
        if (!byGroupe.has(row.groupe_code)) {
            byGroupe.set(row.groupe_code, { name: row.groupe_code, items: [] });
        }
        byGroupe.get(row.groupe_code)!.items.push({
            label: row.mois.toISOString().slice(0, 7),
            value: surCentUneDecimale(row.taux_alignement),
        });
    }

    return { series: Array.from(byGroupe.values()) };
}

/** Un item par groupe (label = CODE, même convention que `mapGroupeStatParticipationToDTO`), value = années, déjà arrondies à 1 décimale par la vue source. Ordre préservé (déjà trié par le repository). */
export function mapGroupeStatCumulMandatsToDTO(rows: GroupeStatCumulMandatsParGroupeRow[]): GroupeStatCumulMandatsDTO {
    return {
        items: rows.map((row) => ({
            label: row.groupe_code,
            value: row.average_cumulated_years,
        })),
    };
}

/**
 * Une série par groupe, un item "Pour"/"Contre"/"Abstention" par série —
 * ordre des groupes préservé (déjà trié par le repository). Le nom de série
 * est le CODE court du groupe (ex: "RN"), pas le libellé complet (ex:
 * "Rassemblement National") — trop long pour tenir sur l'axe d'un
 * stacked-bar avec un groupe par barre.
 */
export function mapGroupeStatPositionsVoteToDTO(rows: GroupeStatPositionVoteRow[]): GroupeStatPositionsVoteDTO {
    const byGroupe = new Map<string, { name: string; items: { label: string; value: number }[] }>();

    for (const row of rows) {
        if (!byGroupe.has(row.groupe_code)) {
            byGroupe.set(row.groupe_code, { name: row.groupe_code, items: [] });
        }
        const label = POSITION_LABELS[row.position] ?? row.position;
        byGroupe.get(row.groupe_code)!.items.push({ label, value: row.pourcentage });
    }

    return { series: Array.from(byGroupe.values()) };
}

/** Un item par groupe, label = CODE (pas le libellé complet) — même convention que `mapGroupeStatPositionsVoteToDTO`. Ordre préservé (déjà trié par le repository). */
export function mapGroupeStatExpressionVotesToDTO(rows: GroupeStatExpressionVoteRow[]): GroupeStatExpressionVotesDTO {
    return {
        items: rows.map((row) => ({
            label: row.groupe_code,
            value: row.taux_expression_votes ?? 0,
        })),
    };
}

/** label = CODE du groupe (pas le libellé complet) — même convention que `mapGroupeStatPositionsVoteToDTO`/`mapGroupeStatExpressionVotesToDTO`, pour permettre un lookup fiable par code côté thème (`getGroupesCards`). */
export function mapGroupeStatParticipationToDTO(rows: GroupeStatParticipationRow[]): GroupeStatParticipationDTO {
    return {
        items: rows.map((row) => ({
            label: row.groupe_code,
            value: row.taux_participation ?? 0,
        })),
    };
}

export function mapGroupeStatParticipationEvolutionToDTO(rows: GroupeStatParticipationEvolutionPointEntity[]): GroupeStatParticipationEvolutionDTO {
    return {
        points: rows.map((row) => ({
            label: row.mois.toISOString().slice(0, 7),
            value: row.taux_participation_moyen ?? 0,
        })),
    };
}

/** Une série par groupe (nom = CODE, même convention que `mapGroupeStatPositionsVoteToDTO`), un item par mois — pour le graphe superposé par défaut de `entity-chart` (`groupes.participation-evolution-groupes`). Ordre des groupes préservé (déjà trié par le repository). */
export function mapGroupeStatParticipationEvolutionTousToDTO(rows: GroupeStatParticipationEvolutionTousRow[]): GroupeStatParticipationEvolutionTousDTO {
    const byGroupe = new Map<string, { name: string; items: { label: string; value: number }[] }>();

    for (const row of rows) {
        if (!byGroupe.has(row.groupe_code)) {
            byGroupe.set(row.groupe_code, { name: row.groupe_code, items: [] });
        }
        byGroupe.get(row.groupe_code)!.items.push({
            label: row.mois.toISOString().slice(0, 7),
            value: row.taux_participation_moyen ?? 0,
        });
    }

    return { series: Array.from(byGroupe.values()) };
}

export function mapGroupeListToDTO(rows: GroupeListItemRow[]): GroupeListDTO {
    return rows.map((row) => ({
        code: row.groupe_code,
        label: row.groupe_label ?? row.groupe_code,
    }));
}
