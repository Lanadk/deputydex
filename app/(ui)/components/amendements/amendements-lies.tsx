import React from "react";
import Link from "next/link";
import { AmendementIssueBadge } from "@/app/(ui)/components/amendements/amendement-issue-badge";
import type { AmendementLieDTO } from "@/app/contracts/api.types";

/** Des amendements cités par leur numéro : amendement modifié, sous-amendements, identiques. */
export function AmendementsLies({ amendements }: Readonly<{ amendements: AmendementLieDTO[] }>) {
    return (
        <ul className="amendements-lies">
            {amendements.map(({ uid, numero, auteur, issue }) => (
                <li key={uid}>
                    <Link href={`/amendements/${uid}`} className="amendements-lies__lien">
                        <span><strong>n° {numero ?? "—"}</strong>{auteur && ` · ${auteur.nom}`}</span>
                        <AmendementIssueBadge issue={issue} />
                    </Link>
                </li>
            ))}
        </ul>
    );
}
