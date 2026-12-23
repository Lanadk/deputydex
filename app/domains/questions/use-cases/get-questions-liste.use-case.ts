import { err, isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { fromRepository } from "@/app/_shared/result-pattern/app-error";
import { PaginatedResult } from "@/app/_shared/pagination/paginated-result";
import { IQuestionsListeRepository } from "@/app/domains/questions/repositories/IQuestionsListeRepository";
import { QuestionsListeFilters, QUESTIONS_PAGE_SIZE } from "@/app/domains/questions/filters/questions-liste.filters";
import { QuestionItemDTO, QuestionTexteDTO } from "@/app/domains/questions/dto/questions-liste.dto";
import { mapEntityToQuestionItemDTO, mapEntityToQuestionTexteDTO } from "@/app/domains/questions/mappers/questions-liste.mapper";

/** De la plus récente à la plus ancienne. */
export function sortQuestions(questions: QuestionItemDTO[]): QuestionItemDTO[] {
    return [...questions].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "") || b.uid.localeCompare(a.uid));
}

export async function getQuestionsListeUseCase(
    repository: IQuestionsListeRepository,
    filters: QuestionsListeFilters
): Promise<Result<PaginatedResult<QuestionItemDTO>, "DB_ERROR">> {
    const read = await fromRepository(() => repository.getQuestionsPage(filters));
    if (isErr(read)) return read;
    const { rows, total } = read.data;

    return ok({
        items: rows.map(mapEntityToQuestionItemDTO),
        total,
        page: filters.page,
        pageSize: QUESTIONS_PAGE_SIZE,
        pageCount: Math.max(1, Math.ceil(total / QUESTIONS_PAGE_SIZE)),
    });
}

export async function getDeputeQuestionsListeUseCase(
    repository: IQuestionsListeRepository,
    uid: string,
    legislature: number
): Promise<Result<QuestionItemDTO[], "DB_ERROR">> {
    const read = await fromRepository(() => repository.getDeputeQuestionsListe(uid, legislature));
    if (isErr(read)) return read;
    return ok(sortQuestions(read.data.map(mapEntityToQuestionItemDTO)));
}

export async function getQuestionTexteUseCase(
    repository: IQuestionsListeRepository,
    uid: string
): Promise<Result<QuestionTexteDTO, "NOT_FOUND" | "DB_ERROR">> {
    const read = await fromRepository(() => repository.getTexte(uid));
    if (isErr(read)) return read;
    return read.data ? ok(mapEntityToQuestionTexteDTO(read.data)) : err("NOT_FOUND");
}
