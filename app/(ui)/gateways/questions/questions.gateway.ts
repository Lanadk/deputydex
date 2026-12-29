import { IQuestionsGateway } from "@/app/domains/questions/gateways/IQuestionsGateway";
import { DeputeQuestionsDTO, QuestionsDTO } from "@/app/domains/questions/dto/questions.dto";
import { getJson, getJsonOrNull } from "@/app/(ui)/_shared/http/get-json";
import { QuestionsSuiviDTO } from "@/app/domains/questions/dto/questions-reponses.dto";

import { PaginatedResult } from "@/app/_shared/pagination/paginated-result";
import { QuestionDTO, QuestionItemDTO, ThemeQuestionsDTO } from "@/app/domains/questions/dto/questions-liste.dto";

export const questionsGateway: IQuestionsGateway = {
    getQuestions: (legislature) =>
        getJson<QuestionsDTO>(`/api/questions/${legislature}`, {
            errorMessage: `Failed to get questions of legislature ${legislature}`,
        }),
    getQuestionsSuivi: (legislature) =>
        getJson<QuestionsSuiviDTO>(`/api/questions/${legislature}/suivi`, {
            errorMessage: `Failed to get questions answers of legislature ${legislature}`,
        }),
    getDeputeQuestions: (uid, legislature) =>
        getJson<DeputeQuestionsDTO>(`/api/deputes/${uid}/questions/${legislature}`, {
            errorMessage: `Failed to get questions of depute ${uid}`,
        }),
    getQuestionsListe: (legislature, { page, ...filtres }) =>
        getJson<PaginatedResult<QuestionItemDTO>>(
            `/api/questions/${legislature}/liste?${new URLSearchParams({ ...filtres, page: String(page) })}`,
            { errorMessage: `Failed to get questions list of legislature ${legislature}` }
        ),
    getDeputeQuestionsListe: (uid, legislature) =>
        getJson<QuestionItemDTO[]>(`/api/deputes/${uid}/questions/${legislature}/liste`, {
            errorMessage: `Failed to get questions list of depute ${uid}`,
        }),
    getThemesQuestions: (legislature, type) =>
        getJson<ThemeQuestionsDTO[]>(`/api/questions/${legislature}/themes?type=${type}`, {
            errorMessage: `Failed to get questions themes of legislature ${legislature}`,
        }),
    findQuestion: (uid) =>
        getJsonOrNull<QuestionDTO>(`/api/questions/detail/${uid}`, { errorMessage: `Failed to get question ${uid}` }),
};
