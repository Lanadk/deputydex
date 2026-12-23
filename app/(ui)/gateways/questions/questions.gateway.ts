import { IQuestionsGateway } from "@/app/domains/questions/gateways/IQuestionsGateway";
import { DeputeQuestionsDTO, QuestionsDTO } from "@/app/domains/questions/dto/questions.dto";
import { getJson } from "@/app/(ui)/_shared/http/get-json";

export const questionsGateway: IQuestionsGateway = {
    getQuestions: (legislature) =>
        getJson<QuestionsDTO>(`/api/questions/${legislature}`, {
            errorMessage: `Failed to get questions of legislature ${legislature}`,
        }),
    getDeputeQuestions: (uid, legislature) =>
        getJson<DeputeQuestionsDTO>(`/api/deputes/${uid}/questions/${legislature}`, {
            errorMessage: `Failed to get questions of depute ${uid}`,
        }),
};
