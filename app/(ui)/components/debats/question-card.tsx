"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BadgeLib } from "@/app/(ui)/component-library/atoms/badge/badge-lib";
import { Orateur } from "@/app/(ui)/components/debats/orateur";
import { questionTitre } from "@/app/(ui)/_shared/adapter/debats-card.adapter";
import { formatJourLongFr } from "@/app/_shared/utils/date";
import type { QuestionItemDTO } from "@/app/domains/questions/dto/questions-liste.dto";

/** Une question dans une liste : qui la pose, sur quoi, et le lien vers sa page. */
export function QuestionCard({ question }: Readonly<{ question: QuestionItemDTO }>) {
    return (
        <Link href={`/debats/question/${question.uid}`} className="question-carte">
            {question.auteur && <Orateur nom={question.auteur} photo={question.auteurPhoto} groupeCode={question.groupeCode} />}
            <span className="question-carte__titre">{questionTitre(question)}</span>
            <span className="question-carte__detail">
                {[question.ministere && `à : ${question.ministere}`, question.date && formatJourLongFr(question.date)]
                    .filter(Boolean)
                    .join(" · ")}
            </span>
            <span className="question-carte__pied">
                <BadgeLib text={question.repondue ? "Répondue" : "Sans réponse"} variant="primary" />
                <span className="question-carte__lire">
                    Lire <ArrowRight aria-hidden="true" size={14} />
                </span>
            </span>
        </Link>
    );
}
