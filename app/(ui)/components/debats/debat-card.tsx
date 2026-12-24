"use client";

import React from "react";
import Link from "next/link";
import { LinkCardLib } from "@/app/(ui)/component-library/molecules/link-card/link-card-lib";
import { PersonListLib } from "@/app/(ui)/component-library/molecules/person/person-lib";
import { personneProps } from "@/app/(ui)/components/debats/orateur";
import { estSeanceDeQuestions } from "@/app/domains/debats/seance-de-questions";
import { compter } from "@/app/_shared/utils/compter";
import { formatJourLongFr } from "@/app/_shared/utils/date";
import type { DebatDTO } from "@/app/domains/debats/dto/debats.dto";

/** Portraits montrés sur la carte ; les autres orateurs sont comptés. */
const ORATEURS_MONTRES = 3;

/** Un débat dans une liste : son sujet et ses principaux orateurs. */
export function DebatCard({ debat, legislature, datee }: Readonly<{
    debat: DebatDTO;
    legislature: number;
    /** Liste non rangée par jour : la carte porte sa date. */
    datee?: boolean;
}>) {
    const orateurs = debat.orateurs ?? 0;
    const montres = debat.principauxOrateurs.slice(0, ORATEURS_MONTRES);
    const questions = estSeanceDeQuestions(debat.titre);

    return (
        <LinkCardLib
            linkAs={Link}
            color={questions ? "var(--chart-2)" : "var(--chart-1)"}
            href={`/debats/seance/${legislature}/${debat.id}`}
            title={debat.titre ?? "Séance, hors ordre du jour"}
            subtitle={datee && formatJourLongFr(debat.jour)}
            media={montres.length > 0 && (
                <PersonListLib
                    ariaLabel="Principaux orateurs"
                    people={montres.map((o) => ({ id: o.uid, ...personneProps(o) }))}
                    more={orateurs > montres.length ? `+${orateurs - montres.length}` : undefined}
                />
            )}
            footer={debat.orateurs === null ? compter(debat.paragraphes, "paragraphe") : compter(orateurs, "orateur")}
            action="Suivre le débat"
        />
    );
}
