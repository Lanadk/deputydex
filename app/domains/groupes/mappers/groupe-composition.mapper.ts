import {ExtremeAgeRow, GroupeCompositionEntity} from "@/app/domains/groupes/entities/groupe-composition.entity";
import {GroupeCompositionDTO, GroupeExtremeAge} from "@/app/domains/groupes/dto/groupe-composition.dto";

const mapExtreme = (row: ExtremeAgeRow | null): GroupeExtremeAge | null =>
    row && {nom: `${row.prenom} ${row.nom}`, age: row.age};

export const mapEntityToGroupeCompositionDTO = (
    entity: GroupeCompositionEntity,
): GroupeCompositionDTO => ({
    countActifMembers: entity.groupeCountMembers,
    averageMemberAge: entity.averageAge,
    averageCumulatedMandat: entity.averageCumulatedYears,
    averageFemmePercent: entity.parite?.pct_femmes ?? null,
    parite: entity.parite && {
        homme: entity.parite.pct_hommes,
        femme: entity.parite.pct_femmes,
    },
    topDepartementsElection: entity.topDepartementsElection.map(row => ({
        label: row.election_departement,
        count: row.nb_acteurs,
    })),
    topDepartementsNaissance: entity.topDepartementsNaissance.map(row => ({
        label: row.departement,
        count: row.nb_acteurs,
    })),
    topPaysNaissance: entity.topPaysNaissance.map(row => ({
        label: row.pays,
        count: row.nb_acteurs,
    })),
    professionFamilles: {
        totalActeursCount: entity.professionFamilles[0]
            ? Number(entity.professionFamilles[0].nb_total_groupe)
            : 0,
        data: entity.professionFamilles.map(row => ({
            label: row.profession_famille,
            acteursCount: Number(row.nb_acteurs),
            percentInGroupe: Number(row.pct_dans_groupe),
        })),
    },
    professionCategories: {
        totalActeursCount: entity.professionCategories[0]
            ? Number(entity.professionCategories[0].nb_total_groupe)
            : 0,
        data: entity.professionCategories.map(row => ({
            label: row.profession_categorie,
            acteursCount: Number(row.nb_acteurs),
            percentInGroupe: Number(row.pct_dans_groupe),
        })),
    },
    trancheAge: entity.trancheAge.map(row => ({
        label: row.tranche_age,
        acteursCount: Number(row.nb_acteurs),
        percentInGroupe: Number(row.pourcentage),
    })),
    extremes: {
        plusAge: mapExtreme(entity.extremes.plusAge),
        plusJeune: mapExtreme(entity.extremes.plusJeune),
    },
});
