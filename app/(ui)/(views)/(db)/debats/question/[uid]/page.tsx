import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BaseLayout, ErrorStateLib } from "lana-ui";
import { QuestionArticle } from "@/app/(ui)/components/debats/question-article";
import { questionTitre } from "@/app/(ui)/_shared/adapter/debats-card.adapter";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";
import { isErr } from "@/app/_shared/result-pattern/result";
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
    return (
        <BaseLayout>
            <QuestionArticle question={result.data} />
        </BaseLayout>
    );
}
