import { IQuestionsGateway } from "@/app/domains/questions/gateways/IQuestionsGateway";
import { DeputeQuestionsDTO, QuestionsDTO } from "@/app/domains/questions/dto/questions.dto";
import { getJson } from "@/app/(ui)/_shared/http/get-json";

import { PaginatedResult } from "@/app/_shared/pagination/paginated-result";
import { QuestionItemDTO, QuestionTexteDTO } from "@/app/domains/questions/dto/questions-liste.dto";

export const questionsGateway: IQuestionsGateway = {
    getQuestions: (legislature) =>
        getJson<QuestionsDTO>(`/api/questions/${legislature}`, {
            errorMessage: `Failed to get questions of legislature ${legislature}`,
        }),
    getDeputeQuestions: (uid, legislature) =>
        getJson<DeputeQuestionsDTO>(`/api/deputes/${uid}/questions/${legislature}`, {
            errorMessage: `Failed to get questions of depute ${uid}`,
        }),
    getQuestionsListe: (legislature, { q, type, page }) =>
        getJson<PaginatedResult<QuestionItemDTO>>(
            `/api/questions/${legislature}/liste?${new URLSearchParams({ q, type, page: String(page) })}`,
            { errorMessage: `Failed to get questions list of legislature ${legislature}` }
        ),
    getDeputeQuestionsListe: (uid, legislature) =>
        getJson<QuestionItemDTO[]>(`/api/deputes/${uid}/questions/${legislature}/liste`, {
            errorMessage: `Failed to get questions list of depute ${uid}`,
        }),
    getQuestionTexte: (uid) =>
        getJson<QuestionTexteDTO>(`/api/questions/texte/${uid}`, {
            errorMessage: `Failed to get text of question ${uid}`,
        }),
};
