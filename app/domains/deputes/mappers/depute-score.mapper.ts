import { ScoreThemeEntity } from "@/app/domains/deputes/entities/score-theme.entity";
import { DeputeScoreComposanteDTO } from "@/app/domains/deputes/dto/depute-score.dto";

export function mapEntityToDeputeScoreComposanteDTO(entity: ScoreThemeEntity): DeputeScoreComposanteDTO {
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
