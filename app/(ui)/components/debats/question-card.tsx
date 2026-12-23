"use client";

import React from "react";
import Link from "next/link";
import { BadgeLib } from "@/app/(ui)/component-library/atoms/badge/badge-lib";
import { LinkCardLib } from "@/app/(ui)/component-library/molecules/link-card/link-card-lib";
import { PersonLib } from "@/app/(ui)/component-library/molecules/person/person-lib";
import { personneProps } from "@/app/(ui)/components/debats/orateur";
import { questionTitre } from "@/app/(ui)/_shared/adapter/debats-card.adapter";
import { formatJourLongFr } from "@/app/_shared/utils/date";
import type { QuestionItemDTO } from "@/app/domains/questions/dto/questions-liste.dto";

/** Une question dans une liste : qui la pose, sur quoi, et le lien vers sa page. */
export function QuestionCard({ question }: Readonly<{ question: QuestionItemDTO }>) {
    const { auteur, auteurPhoto, groupeCode } = question;
    return (
        <LinkCardLib
            linkAs={Link}
            href={`/debats/question/${question.uid}`}
            subtitle={question.date && formatJourLongFr(question.date)}
            media={auteur && <PersonLib {...personneProps({ nom: auteur, photo: auteurPhoto, groupeCode })} />}
            title={questionTitre(question)}
            description={question.ministere && `à : ${question.ministere}`}
            footer={<BadgeLib text={question.repondue ? "Répondue" : "Sans réponse"} variant="primary" />}
            action="Lire"
        />
    );
}
