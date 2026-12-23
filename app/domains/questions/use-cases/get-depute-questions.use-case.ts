import { isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { IQuestionsRepository } from "@/app/domains/questions/repositories/IQuestionsRepository";
import { DeputeQuestionsDTO } from "@/app/domains/questions/dto/questions.dto";
import { mapEntityToQuestionsThemeDTO } from "@/app/domains/questions/mappers/questions.mapper";
import { sortThemesQuestions } from "@/app/domains/questions/use-cases/get-questions.use-case";

/** Questions d'un député sur une législature. Aucune question : compteurs à zéro, pas une erreur. */
export async function getDeputeQuestionsUseCase(
    repository: IQuestionsRepository,
    uid: string,
    legislature: number
): Promise<Result<DeputeQuestionsDTO, "DB_ERROR">> {
    const read = await fromRepository(() => Promise.all([
        repository.getDeputeTotal(uid, legislature),
        repository.getDeputeThemes(uid, legislature),
        repository.getDeputeRang(uid, legislature),
    ]));
    if (isErr(read)) return read;
    const [total, themes, rang] = read.data;

    return ok({
        questions: total?.nb_questions ?? 0,
        qg: total?.nb_qg ?? 0,
        qosd: total?.nb_qosd ?? 0,
        qe: total?.nb_qe ?? 0,
        themes: sortThemesQuestions(themes.map(mapEntityToQuestionsThemeDTO)),
        classement: rang ? { rang: rang.rang, effectif: rang.effectif, questionsParMois: rang.questions_par_mois } : null,
    });
}
