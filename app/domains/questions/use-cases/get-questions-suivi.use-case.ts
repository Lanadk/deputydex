import { isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { IQuestionsReponsesRepository } from "@/app/domains/questions/repositories/IQuestionsReponsesRepository";
import { QuestionsMinistereDTO, QuestionsSuiviDTO } from "@/app/domains/questions/dto/questions-reponses.dto";
import {
    mapEntityToQuestionsMinistereDTO,
    mapEntityToQuestionsReponsesDTO,
} from "@/app/domains/questions/mappers/questions-reponses.mapper";

export function sortMinisteres(ministeres: readonly QuestionsMinistereDTO[]): QuestionsMinistereDTO[] {
    return [...ministeres].sort((a, b) => b.questions - a.questions || a.ministere.localeCompare(b.ministere, "fr"));
}

/** Suivi des questions écrites d'une législature : réponses, délais et ministères interrogés. */
export async function getQuestionsSuiviUseCase(
    repository: IQuestionsReponsesRepository,
    legislature: number
): Promise<Result<QuestionsSuiviDTO, "DB_ERROR">> {
    const read = await fromRepository(() => Promise.all([
        repository.getReponses(legislature),
        repository.getMinisteres(legislature),
    ]));
    if (isErr(read)) return read;
    const [reponses, ministeres] = read.data;

    return ok({
        legislature,
        reponses: reponses ? mapEntityToQuestionsReponsesDTO(reponses) : null,
        ministeres: sortMinisteres(ministeres.map(mapEntityToQuestionsMinistereDTO)),
    });
}
