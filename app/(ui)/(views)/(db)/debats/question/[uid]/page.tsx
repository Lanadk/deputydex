import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircleQuestion } from "lucide-react";
import { notFound } from "next/navigation";
import { BaseLayout } from "@/app/(ui)/component-library/template/base-layout/base-layout-lib";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { HeroPanelLib } from "@/app/(ui)/component-library/molecules/hero-panel/hero-panel-lib";
import { ConversationParoles } from "@/app/(ui)/components/debats/conversation-paroles";
import { PrisesDeParolePanel } from "@/app/(ui)/components/debats/prises-de-parole/prises-de-parole-panel";
import { prisesDeParoleDepuisEchange } from "@/app/domains/debats/prises-de-parole-echange";
import { PersonLib } from "@/app/(ui)/component-library/molecules/person/person-lib";
import { personneProps } from "@/app/(ui)/components/debats/orateur";
import { questionTitre } from "@/app/(ui)/_shared/adapter/debats-card.adapter";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";
import { isErr } from "@/app/_shared/result-pattern/result";
import { formatJourLongFr } from "@/app/_shared/utils/date";
import { capitalizeFirst } from "@/app/_shared/utils/string";
import { TYPE_QUESTION_LABELS } from "@/app/domains/questions/question-type";
import { getQuestionUseCase } from "@/app/domains/questions/use-cases/get-questions-liste.use-case";
import { prismaQuestionsListeRepository } from "@/app/infrastructure/questions/repositories/prisma-questions-liste.repository";

type Props = { params: Promise<{ uid: string }> };

const lireQuestion = cache((uid: string) => getQuestionUseCase(prismaQuestionsListeRepository, uid));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { uid } = await params;
    const result = await lireQuestion(uid);
    if (isErr(result)) return {};
    const question = result.data;
    return buildPageMetadata({
        title: questionTitre(question),
        description: `${TYPE_QUESTION_LABELS[question.type]}${question.auteur ? ` de ${question.auteur}` : ""} : la question et la réponse.`,
        path: `/debats/question/${uid}`,
    });
}

export default async function QuestionPage({ params }: Props) {
    const result = await lireQuestion((await params).uid);
    if (isErr(result)) {
        if (result.error === "NOT_FOUND") notFound();
        return <BaseLayout><ErrorStateLib /></BaseLayout>;
    }
    const question = result.data;

    return (
        <BaseLayout>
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
        </BaseLayout>
    );
}
