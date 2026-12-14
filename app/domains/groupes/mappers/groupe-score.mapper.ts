import { ScoreThemeEntity } from "@/app/domains/deputes/entities/score-theme.entity";
import { GroupeScoreComposanteDTO } from "@/app/domains/groupes/dto/groupe-score.dto";

export function mapEntityToGroupeScoreComposanteDTO(entity: ScoreThemeEntity): GroupeScoreComposanteDTO {
    return {
        id: entity.theme,
        label: entity.libelle,
        description: entity.description,
        poids: entity.poids,
        score: entity.score,
        rang: entity.rang,
        effectif: entity.effectif,
        valeur: entity.valeur,
        unite: entity.unite,
    };
}
