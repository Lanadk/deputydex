import React from "react";
import Link from "next/link";
import { BadgeLib, LinkCardLib } from "lana-ui";
import { scrutinResultatColor } from "@/app/(ui)/_shared/adapter/scrutin-resultat.adapter";
import { shortScrutinTitre } from "@/app/(ui)/components/scrutins/scrutin-titre";
import { formatJourLongFr } from "@/app/_shared/utils/date";
import type { ScrutinListItemDTO } from "@/app/contracts/api.types";

export const formatVoix = ({ pour, contre, abstentions }: Pick<ScrutinListItemDTO, "pour" | "contre" | "abstentions">): string =>
    `${pour ?? "–"} pour · ${contre ?? "–"} contre · ${abstentions ?? "–"} abst.`;

/** Un scrutin dans la liste d'un dossier : sur quoi porte le vote, son résultat et ses voix. */
export function ScrutinCard({ scrutin }: Readonly<{ scrutin: ScrutinListItemDTO }>) {
    const { uid, numero, date, titre, objet, resultat } = scrutin;
    const color = scrutinResultatColor(resultat.isAdopte);
    return (
        <LinkCardLib
            linkAs={Link}
            color={color}
            href={`/scrutins/${uid}`}
            title={titre ? shortScrutinTitre(titre) : `Scrutin n° ${numero ?? uid}`}
            subtitle={[objet.libelle, date && formatJourLongFr(date.slice(0, 10)), numero && `scrutin n° ${numero}`].filter(Boolean).join(" · ")}
            footer={
                <span className="scrutin-card__bilan">
                    {resultat.libelle && <BadgeLib text={resultat.libelle} style={{ color: "var(--ui-white)", backgroundColor: color }} />}
                    <span>{formatVoix(scrutin)}</span>
                </span>
            }
            action="Voir le vote"
        />
    );
}
