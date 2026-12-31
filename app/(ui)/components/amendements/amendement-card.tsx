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
export function AmendementCard({ amendement, hideDossier }: Readonly<{
    amendement: AmendementListItemDTO;
    /** Liste d'un seul dossier : son titre se répéterait sur chaque carte. */
    hideDossier?: boolean;
}>) {
    const { auteur, article, extrait, issue } = amendement;
    const dossierTitle = hideDossier ? null : amendement.dossier?.titre;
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
            description={(dossierTitle || extrait) && (
                <span className="amendement-card__texte">
                    {dossierTitle && <strong>{capitalizeFirst(dossierTitle)}</strong>}
                    {extrait && <span className="amendement-card__extrait">{extrait}</span>}
                </span>
            )}
            footer={<AmendementIssueBadge issue={issue} />}
            action="Lire"
        />
    );
}
