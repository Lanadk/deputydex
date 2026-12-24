import { QuestionsMinistereDTO, QuestionsReponsesDTO } from "@/app/domains/questions/dto/questions-reponses.dto";

export function etatsReponses(dto: QuestionsReponsesDTO): { label: string; value: number }[] {
    return [
        { label: "Avec réponse", value: dto.repondues },
        { label: "En attente", value: dto.enAttente },
        { label: "Closes sans réponse", value: dto.closes },
    ];
}

export function tranchesDelais({ delais }: QuestionsReponsesDTO): { label: string; value: number }[] {
    return [
        { label: "1 mois au plus", value: delais.unMois },
        { label: "1 à 2 mois", value: delais.deuxMois },
        { label: "2 à 4 mois", value: delais.quatreMois },
        { label: "4 à 6 mois", value: delais.sixMois },
        { label: "6 à 12 mois", value: delais.douzeMois },
        { label: "Plus d'un an", value: delais.plus },
    ];
}

export function libelleMinistereAvecTaux({ ministere, tauxReponse }: QuestionsMinistereDTO): string {
    return `${ministere} (${tauxReponse.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} % répondues)`;
}
