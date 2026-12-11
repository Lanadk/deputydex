import {GroupeCohesionDTO} from "@/app/domains/groupes/dto/groupe-cohesion.dto";
import {GroupeCohesionEntity} from "@/app/domains/groupes/entities/groupe-cohesion.entity";

/** Échelle 0-1 → entier sur 100 (null conservé). */
function surCent(value: number | null | undefined): number | null {
    return value != null ? Math.round(value * 100) : null;
}

export function mapEntityToGroupeCohesionDTO(entity: GroupeCohesionEntity): GroupeCohesionDTO {
    return {
        evolutionCohesionLegislature: entity.evolutionCohesionLegislature.map((row) => ({
            key: row.mois.toISOString().slice(0, 7),
            value: row.taux_alignement != null ? Math.round(row.taux_alignement * 1000) / 10 : 0,
        })),
        tauxAlignementLegislature: surCent(entity.cohesionLegislature?.taux_alignement),
        indiceHixLegislature: surCent(entity.cohesionLegislature?.taux_cohesion),
        nbScrutinsCouverts: entity.couvertureScrutins?.nb_scrutins_couverts ?? null,
        tauxParticipationLegislature: entity.participationLegislature?.taux_participation_legislature ?? null,
        tauxProximiteGouvernement: surCent(entity.proximiteGouvernement?.taux_proximite),
    };
}
