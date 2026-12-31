import React from "react";
import Link from "next/link";
import { LinkCardLib, PersonListLib } from "lana-ui";
import { personneProps } from "@/app/(ui)/components/debats/orateur";
import { dossierHref } from "@/app/(ui)/components/dossiers/dossier-href";
import { DOSSIER_STATUT_COLORS } from "@/app/(ui)/components/dossiers/dossier-options";
import { compter } from "@/app/_shared/utils/compter";
import { formatJourLongFr } from "@/app/_shared/utils/date";
import { capitalizeFirst } from "@/app/_shared/utils/string";
import type { DossierListItemDTO } from "@/app/contracts/api.types";

/** Au-delà, la carte compte les rapporteurs restants au lieu de les montrer. */
const SHOWN_RAPPORTEURS = 3;

/** Un dossier dans la liste : son sujet, où il en est et ce qu'il contient. */
export function DossierCard({ dossier }: Readonly<{ dossier: DossierListItemDTO }>) {
    const { uid, titre, procedure, etat, derniereActivite, amendements, scrutins, debats, rapporteurs } = dossier;
    const contents = [
        amendements > 0 && compter(amendements, "amendement"),
        scrutins > 0 && compter(scrutins, "scrutin"),
        debats > 0 && compter(debats, "débat"),
    ].filter(Boolean).join(" · ");
    return (
        <LinkCardLib
            linkAs={Link}
            color={DOSSIER_STATUT_COLORS[etat.statut]}
            href={dossierHref(uid)}
            title={capitalizeFirst(titre)}
            subtitle={[procedure, derniereActivite && `dernière étape le ${formatJourLongFr(derniereActivite)}`].filter(Boolean).join(" · ")}
            description={<>
                <strong>{etat.libelle}.</strong> {etat.detail}
                {rapporteurs.length > 0 && (
                    <span className="mt-3 flex flex-col items-start gap-1">
                        <span>{rapporteurs.length > 1 ? "Rapporteurs" : "Rapporteur"}</span>
                        <PersonListLib
                            ariaLabel="Rapporteurs"
                            people={rapporteurs.slice(0, SHOWN_RAPPORTEURS).map((person) => ({ id: person.uid, ...personneProps(person) }))}
                            more={rapporteurs.length > SHOWN_RAPPORTEURS ? `+${rapporteurs.length - SHOWN_RAPPORTEURS}` : undefined}
                        />
                    </span>
                )}
            </>}
            footer={contents}
        />
    );
}
