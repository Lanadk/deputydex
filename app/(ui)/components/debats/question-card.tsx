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
    const { auteur, auteurPhoto, groupeCode, repondue } = question;
    const couleur = repondue ? "var(--ui-success)" : "var(--ui-warning)";

    return (
        <LinkCardLib
            linkAs={Link}
            color={couleur}
            href={`/debats/question/${question.uid}`}
            title={questionTitre(question)}
            subtitle={question.date && formatJourLongFr(question.date)}
            media={auteur && <PersonLib {...personneProps({ nom: auteur, photo: auteurPhoto, groupeCode })} />}
            description={question.ministere && `à : ${question.ministere}`}
            footer={
                <BadgeLib
                    text={repondue ? "✓ Répondue" : "En attente de réponse"}
                    style={{ border: `1px solid ${couleur}`, background: "transparent", color: "inherit" }}
                />
            }
            action="Lire"
        />
    );
}
