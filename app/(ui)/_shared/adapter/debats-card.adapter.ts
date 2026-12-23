import type { ExpandableCardItem, ExpandableCardLibProps } from "@/app/(ui)/component-library/molecules/expandable-card/expandable-card-lib";
import { formatJourLongFr } from "@/app/_shared/utils/date";
import { TYPE_QUESTION_LABELS } from "@/app/domains/questions/question-type";
import type { DebatDTO, ParoleDTO } from "@/app/domains/debats/dto/debats.dto";
import type { QuestionItemDTO, QuestionTexteDTO } from "@/app/domains/questions/dto/questions-liste.dto";

type Card = Omit<ExpandableCardLibProps, "loadItems">;

export function debatToCard(debat: DebatDTO): Card {
    return {
        title: debat.titre ?? "Séance, hors ordre du jour",
        subtitle: debat.jour ? formatJourLongFr(debat.jour) : null,
        stats: [
            ...(debat.orateurs === null ? [] : [{ label: debat.orateurs > 1 ? "orateurs" : "orateur", value: debat.orateurs }]),
            { label: debat.paragraphes > 1 ? "paragraphes" : "paragraphe", value: debat.paragraphes },
        ],
        itemsLabel: "Lire les prises de parole",
        emptyLabel: "Aucune prise de parole à afficher pour ce débat.",
    };
}

export function paroleToItem(parole: ParoleDTO): ExpandableCardItem {
    return { id: parole.id, label: parole.orateur, summary: parole.texte, fullSummary: true };
}

/** `avecAuteur` : inutile sur la fiche du député qui pose la question. */
export function questionToCard(question: QuestionItemDTO, { avecAuteur }: { avecAuteur: boolean }): Card {
    return {
        title: question.sujet ?? question.rubrique ?? `Question n° ${question.numero ?? question.uid}`,
        subtitle: [
            avecAuteur ? question.auteur : null,
            TYPE_QUESTION_LABELS[question.type],
            question.ministere,
            question.date ? formatJourLongFr(question.date) : null,
        ].filter(Boolean).join(" · "),
        badges: [...(question.rubrique ? [question.rubrique] : []), question.repondue ? "Répondue" : "Sans réponse"],
        itemsLabel: "Lire la question et la réponse",
        emptyLabel: "Le texte de cette question n'est pas disponible.",
    };
}

export function questionTexteToItems({ question, reponse }: QuestionTexteDTO): ExpandableCardItem[] {
    const items: ExpandableCardItem[] = [];
    if (question) items.push({ id: "question", label: "Question", summary: question, fullSummary: true });
    // Sans texte de question (question au Gouvernement), le compte rendu porte l'échange entier.
    if (reponse) items.push({ id: "reponse", label: question ? "Réponse" : "Question et réponse", summary: reponse, fullSummary: true });
    return items;
}
