import { capitalizeFirst } from "@/app/_shared/utils/string";
import type { QuestionItemDTO } from "@/app/domains/questions/dto/questions-liste.dto";

export function questionTitre(question: QuestionItemDTO): string {
    return question.sujet ?? capitalizeFirst(question.rubrique ?? `question n° ${question.numero ?? question.uid}`);
}
