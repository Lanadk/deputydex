import { isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { IQuestionsRepository } from "@/app/domains/questions/repositories/IQuestionsRepository";
import { QuestionsDTO, QuestionsGroupeDTO, QuestionsThemeDTO } from "@/app/domains/questions/dto/questions.dto";
import {
    mapEntityToQuestionsDeputeDTO,
    mapEntityToQuestionsGroupeDTO,
    mapEntityToQuestionsThemeDTO,
    mapEntityToQuestionsTotalDTO,
} from "@/app/domains/questions/mappers/questions.mapper";
import { sortDeputesParQuestions } from "@/app/domains/questions/questions-classement";

export function sortThemesQuestions(themes: readonly QuestionsThemeDTO[]): QuestionsThemeDTO[] {
    return [...themes].sort((a, b) => a.rang - b.rang);
}

export function sortGroupesParQuestions(groupes: readonly QuestionsGroupeDTO[]): QuestionsGroupeDTO[] {
    return [...groupes].sort((a, b) => b.questions - a.questions || a.groupeCode.localeCompare(b.groupeCode, "fr"));
}

/** Questions d'une législature : volumes, thèmes et classement des députés. Législature sans question : `total` null, listes vides. */
export async function getQuestionsUseCase(
    repository: IQuestionsRepository,
    legislature: number
): Promise<Result<QuestionsDTO, "DB_ERROR">> {
    const read = await fromRepository(() => Promise.all([
        repository.getTotal(legislature),
        repository.getThemes(legislature),
        repository.getDeputes(legislature),
        repository.getGroupes(legislature),
    ]));
    if (isErr(read)) return read;
    const [total, themes, deputes, groupes] = read.data;

    return ok({
        legislature,
        total: total ? mapEntityToQuestionsTotalDTO(total) : null,
        themes: sortThemesQuestions(themes.map(mapEntityToQuestionsThemeDTO)),
        groupes: sortGroupesParQuestions(groupes.map(mapEntityToQuestionsGroupeDTO)),
        deputes: sortDeputesParQuestions(deputes.map(mapEntityToQuestionsDeputeDTO)),
    });
}
