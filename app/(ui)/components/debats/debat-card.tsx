"use client";

import React from "react";
import Link from "next/link";
import { LinkCardLib } from "@/app/(ui)/component-library/molecules/link-card/link-card-lib";
import { PersonListLib } from "@/app/(ui)/component-library/molecules/person/person-lib";
import { personneProps } from "@/app/(ui)/components/debats/orateur";
import { formatJourLongFr } from "@/app/_shared/utils/date";
import type { DebatDTO } from "@/app/domains/debats/dto/debats.dto";

/** Un débat dans la liste : son sujet, ses principaux orateurs et le lien vers sa page. */
export function DebatCard({ debat, legislature }: Readonly<{ debat: DebatDTO; legislature: number }>) {
    const orateurs = debat.orateurs ?? 0;
    return (
        <LinkCardLib
            linkAs={Link}
            href={`/debats/seance/${legislature}/${debat.id}`}
            subtitle={debat.jour && formatJourLongFr(debat.jour)}
            title={debat.titre ?? "Séance, hors ordre du jour"}
            media={debat.principauxOrateurs.length > 0 && (
                <PersonListLib
                    ariaLabel="Principaux orateurs"
                    people={debat.principauxOrateurs.map((o) => ({ id: o.uid, ...personneProps(o) }))}
                />
            )}
            footer={`${orateurs} orateur${orateurs > 1 ? "s" : ""}`}
            action="Suivre le débat"
        />
    );
}
