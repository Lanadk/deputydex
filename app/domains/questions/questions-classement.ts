import { QuestionsDeputeDTO } from "@/app/domains/questions/dto/questions.dto";

const nomTri = (d: QuestionsDeputeDTO) => `${d.nom ?? ""} ${d.prenom ?? ""}`;

/** De celui qui pose le plus de questions par mois à celui qui en pose le moins, ex æquo par nom. Ne modifie pas la liste reçue. */
export function sortDeputesParQuestions(deputes: readonly QuestionsDeputeDTO[]): QuestionsDeputeDTO[] {
    return [...deputes].sort((a, b) => b.questionsParMois - a.questionsParMois || nomTri(a).localeCompare(nomTri(b), "fr"));
}
