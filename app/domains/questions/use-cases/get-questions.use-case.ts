import { isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { IQuestionsRepository } from "@/app/domains/questions/repositories/IQuestionsRepository";
import { QuestionsDTO, QuestionsThemeDTO } from "@/app/domains/questions/dto/questions.dto";
import {
    mapEntityToQuestionsDeputeDTO,
    mapEntityToQuestionsThemeDTO,
    mapEntityToQuestionsTotalDTO,
} from "@/app/domains/questions/mappers/questions.mapper";
import { sortDeputesParQuestions } from "@/app/domains/questions/questions-classement";

export const NB_THEMES_QUESTIONS = 10;

export function sortThemesQuestions(themes: readonly QuestionsThemeDTO[]): QuestionsThemeDTO[] {
    return [...themes].sort((a, b) => a.rang - b.rang);
}

/** Questions d'une législature : volumes, thèmes et classement des députés. Législature sans question : `total` null, listes vides. */
export async function getQuestionsUseCase(
    repository: IQuestionsRepository,
    legislature: number
): Promise<Result<QuestionsDTO, "DB_ERROR">> {
    const read = await fromRepository(() => Promise.all([
        repository.getTotal(legislature),
        repository.getThemes(legislature, NB_THEMES_QUESTIONS),
        repository.getDeputes(legislature),
    ]));
    if (isErr(read)) return read;
    const [total, themes, deputes] = read.data;

    return ok({
        legislature,
        total: total ? mapEntityToQuestionsTotalDTO(total) : null,
        themes: sortThemesQuestions(themes.map(mapEntityToQuestionsThemeDTO)),
        deputes: sortDeputesParQuestions(deputes.map(mapEntityToQuestionsDeputeDTO)),
    });
}
