"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PileOrateurs } from "@/app/(ui)/components/debats/orateur";
import { formatJourLongFr } from "@/app/_shared/utils/date";
import type { DebatDTO } from "@/app/domains/debats/dto/debats.dto";

/** Un débat dans la liste : son sujet, ses principaux orateurs et le lien vers sa page. */
export function DebatCard({ debat, legislature }: Readonly<{ debat: DebatDTO; legislature: number }>) {
    return (
        <Link href={`/debats/seance/${legislature}/${debat.id}`} className="question-carte">
            <span className="question-carte__detail">{debat.jour && formatJourLongFr(debat.jour)}</span>
            <span className="question-carte__titre">{debat.titre ?? "Séance, hors ordre du jour"}</span>
            {debat.principauxOrateurs.length > 0 && <PileOrateurs orateurs={debat.principauxOrateurs} />}
            <span className="question-carte__pied">
                <span className="question-carte__detail">
                    {debat.orateurs} orateur{(debat.orateurs ?? 0) > 1 ? "s" : ""}
                </span>
                <span className="question-carte__lire">
                    Suivre le débat <ArrowRight aria-hidden="true" size={14} />
                </span>
            </span>
        </Link>
    );
}
