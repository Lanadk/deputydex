"use client";

import Link from "next/link";
import { MessageCircleQuestion } from "lucide-react";
import { HeroPanelLib, PersonLib } from "lana-ui";
import { questionTitre } from "@/app/(ui)/_shared/adapter/debats-card.adapter";
import { ConversationParoles } from "@/app/(ui)/components/debats/conversation-paroles";
import { personneProps } from "@/app/(ui)/components/debats/orateur";
import { PrisesDeParolePanel } from "@/app/(ui)/components/debats/prises-de-parole/prises-de-parole-panel";
import { formatJourLongFr } from "@/app/_shared/utils/date";
import { capitalizeFirst } from "@/app/_shared/utils/string";
import { prisesDeParoleDepuisEchange } from "@/app/domains/debats/prises-de-parole-echange";
import type { QuestionDTO } from "@/app/domains/questions/dto/questions-liste.dto";
import { TYPE_QUESTION_LABELS } from "@/app/domains/questions/question-type";

/** Une question et sa réponse. Composant client : une page serveur ne peut pas passer d'icône à `lana-ui`. */
export function QuestionArticle({ question }: Readonly<{ question: QuestionDTO }>) {
    return (
        <article className="question-page">
            <HeroPanelLib
                eyebrow={`${TYPE_QUESTION_LABELS[question.type]}${question.numero ? ` n° ${question.numero}` : ""}`}
                icon={MessageCircleQuestion}
                title={questionTitre(question)}
                color="var(--chart-2)"
            >
            {question.auteur && (
                <Link href={`/deputes/${question.auteurUid}`} className="question-page__auteur">
                    <PersonLib {...personneProps({ nom: question.auteur, photo: question.auteurPhoto, groupeCode: question.groupeCode })} />
                </Link>
            )}

            <dl className="question-page__faits">
                {question.ministere && <div><dt>Adressée à</dt><dd>{question.ministere}</dd></div>}
                {question.date && question.type !== "QG" && <div><dt>Posée le</dt><dd>{formatJourLongFr(question.date)}</dd></div>}
                <div>
                    <dt>Réponse</dt>
                    <dd>{question.dateReponse ? formatJourLongFr(question.dateReponse) : question.repondue ? "Répondue" : "Pas encore de réponse"}</dd>
                </div>
                {question.rubrique && <div><dt>Thème</dt><dd>{capitalizeFirst(question.rubrique)}</dd></div>}
            </dl>
            {question.echange.length > 0 && (
                <PrisesDeParolePanel perimetres={[{ id: "question", label: "Cette question", stats: prisesDeParoleDepuisEchange(question.echange) }]} />
            )}
            </HeroPanelLib>

            {question.echange.length > 0
                ? <ConversationParoles
                    paroles={question.echange}
                    legende={question.dateReponse ? `Réponse du ${formatJourLongFr(question.dateReponse)}` : undefined}
                />
                : <p>Le texte de cette question n&apos;est pas disponible.</p>}
        </article>
    );
}
