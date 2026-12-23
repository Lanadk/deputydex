import React from "react";
import type { ExpandableCardItem, ExpandableCardLibProps } from "@/app/(ui)/component-library/molecules/expandable-card/expandable-card-lib";
import { PersonLib, PersonListLib } from "@/app/(ui)/component-library/molecules/person/person-lib";
import { personneProps } from "@/app/(ui)/components/debats/orateur";
import { formatJourLongFr } from "@/app/_shared/utils/date";
import { capitalizeFirst } from "@/app/_shared/utils/string";
import { TYPE_QUESTION_LABELS } from "@/app/domains/questions/question-type";
import type { DebatDTO, ParoleDTO } from "@/app/domains/debats/dto/debats.dto";
import type { QuestionItemDTO, QuestionTexteDTO } from "@/app/domains/questions/dto/questions-liste.dto";

type Card = Omit<ExpandableCardLibProps, "loadItems">;

export function debatToCard(debat: DebatDTO): Card {
    return {
        title: debat.titre ?? "Séance, hors ordre du jour",
        subtitle: debat.jour ? formatJourLongFr(debat.jour) : null,
        media: debat.principauxOrateurs.length > 0 ? <PersonListLib ariaLabel="Principaux orateurs" people={debat.principauxOrateurs.map((o) => ({ id: o.uid, ...personneProps(o) }))} /> : undefined,
        stats: [
            ...(debat.orateurs === null ? [] : [{ label: debat.orateurs > 1 ? "orateurs" : "orateur", value: debat.orateurs }]),
            { label: debat.paragraphes > 1 ? "paragraphes" : "paragraphe", value: debat.paragraphes },
        ],
        itemsLabel: "Lire les prises de parole",
        emptyLabel: "Aucune prise de parole à afficher pour ce débat.",
    };
}

export function paroleToItem(parole: ParoleDTO): ExpandableCardItem {
    return {
        id: parole.id,
        label: parole.orateur,
        media: <PersonLib {...personneProps({ nom: parole.orateur, photo: parole.photo, groupeCode: parole.groupeCode })} />,
        summary: parole.texte,
        expandableSummary: true,
    };
}

export function questionTitre(question: QuestionItemDTO): string {
    return question.sujet ?? capitalizeFirst(question.rubrique ?? `question n° ${question.numero ?? question.uid}`);
}

/** Question sur la fiche de son auteur ; le titre ouvre sa page. */
export function questionToCard(question: QuestionItemDTO): Card {
    return {
        title: questionTitre(question),
        href: `/debats/question/${question.uid}`,
        subtitle: [
            TYPE_QUESTION_LABELS[question.type],
            question.ministere && `à : ${question.ministere}`,
            question.date ? formatJourLongFr(question.date) : null,
        ].filter(Boolean).join(" · "),
        badges: [
            ...(question.rubrique ? [capitalizeFirst(question.rubrique)] : []),
            question.repondue ? "Répondue" : "Sans réponse",
        ],
        itemsLabel: "Lire la question et la réponse",
        emptyLabel: "Le texte de cette question n'est pas disponible.",
    };
}

export function questionTexteToItems({ question, reponse }: QuestionTexteDTO): ExpandableCardItem[] {
    const items: ExpandableCardItem[] = [];
    if (question) items.push({ id: "question", label: "La question", summary: question, expandableSummary: true });
    // Sans texte de question (question au Gouvernement), le compte rendu porte l'échange entier.
    if (reponse) {
        const label = question ? "La réponse du Gouvernement" : "La question et la réponse";
        items.push({ id: "reponse", label, summary: reponse, expandableSummary: true });
    }
    return items;
}
