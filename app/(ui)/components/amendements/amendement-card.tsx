"use client";

import React from "react";
import Link from "next/link";
import { LinkCardLib, PersonLib } from "lana-ui";
import { amendementIssueColor } from "@/app/(ui)/_shared/adapter/amendement-issue.adapter";
import { AmendementIssueBadge } from "@/app/(ui)/components/amendements/amendement-issue-badge";
import { amendementTitle, auteurLabel, INSTANCE_LABELS } from "@/app/(ui)/components/amendements/amendement-labels";
import { personneProps } from "@/app/(ui)/components/debats/orateur";
import { formatJourLongFr } from "@/app/_shared/utils/date";
import { capitalizeFirst } from "@/app/_shared/utils/string";
import type { AmendementListItemDTO } from "@/app/contracts/api.types";

/** Un amendement dans une liste : ce qu'il vise, qui le dépose et ce qu'il est devenu. */
export function AmendementCard({ amendement }: Readonly<{ amendement: AmendementListItemDTO }>) {
    const { auteur, article, dossier, extrait, issue } = amendement;
    const context = [
        INSTANCE_LABELS[amendement.instance],
        amendement.dateDepot && `déposé le ${formatJourLongFr(amendement.dateDepot)}`,
        amendement.aCredits && "crédits du budget",
    ].filter(Boolean).join(" · ");

    return (
        <LinkCardLib
            linkAs={Link}
            color={amendementIssueColor(issue.code)}
            href={`/amendements/${amendement.uid}`}
            title={[amendementTitle(amendement), article].filter(Boolean).join(" · ")}
            subtitle={context}
            media={auteur && <PersonLib {...personneProps({ ...auteur, nom: auteurLabel(auteur) })} />}
            description={(dossier?.titre || extrait) && (
                <span className="amendement-card__texte">
                    {dossier?.titre && <strong>{capitalizeFirst(dossier.titre)}</strong>}
                    {extrait && <span className="amendement-card__extrait">{extrait}</span>}
                </span>
            )}
            footer={<AmendementIssueBadge issue={issue} />}
            action="Lire"
        />
    );
}
