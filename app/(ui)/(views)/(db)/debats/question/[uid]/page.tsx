import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BaseLayoutLib, ErrorStateLib } from "lana-ui";
import { questionsGateway } from "@/app/(ui)/gateways/questions/questions.gateway";
import { QuestionArticle } from "@/app/(ui)/components/debats/question-article";
import { questionTitre } from "@/app/(ui)/_shared/adapter/debats-card.adapter";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";
import { TYPE_QUESTION_LABELS } from "@/app/domains/questions/question-type";

type Props = { params: Promise<{ uid: string }> };

/** `undefined` : lecture impossible ; `null` : n'existe pas. */
const lireQuestion = cache(async (uid: string) => {
    try {
        return await questionsGateway.findQuestion(uid);
    } catch (error) {
        console.error(error);
        return undefined;
    }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { uid } = await params;
    const question = await lireQuestion(uid);
    if (!question) return {};
    return buildPageMetadata({
        title: questionTitre(question),
        description: `${TYPE_QUESTION_LABELS[question.type]}${question.auteur ? ` de ${question.auteur}` : ""} : la question et la réponse.`,
        path: `/debats/question/${uid}`,
    });
}

export default async function QuestionPage({ params }: Props) {
    const question = await lireQuestion((await params).uid);
    if (question === null) notFound();
    if (!question) return <BaseLayoutLib><ErrorStateLib /></BaseLayoutLib>;

    return (
        <BaseLayoutLib>
            <QuestionArticle question={question} />
        </BaseLayoutLib>
    );
}
