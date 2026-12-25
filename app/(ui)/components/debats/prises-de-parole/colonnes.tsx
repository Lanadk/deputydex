import React from "react";
import Link from "next/link";
import type { ColumnDef } from "@/app/(ui)/component-library/molecules/table/table-lib";
import { GroupCell } from "@/app/(ui)/components/groups/group-cell";
import { libelleCamp } from "@/app/(ui)/components/debats/prises-de-parole/camps";
import { CAMP_AUTRES, CAMP_GOUVERNEMENT } from "@/app/domains/debats/camp";
import type { CampParoleDTO, MesuresParoleDTO, OrateurParoleDTO } from "@/app/domains/debats/dto/prises-de-parole.dto";

/** Pastille du groupe, qui mène à sa fiche ; le Gouvernement et les autres n'en ont pas. */
const celluleCamp = (camp: string) =>
    camp === CAMP_GOUVERNEMENT || camp === CAMP_AUTRES ? libelleCamp(camp) : <GroupCell code={camp} label={libelleCamp(camp)} />;

/** Prises de parole puis mots. */
function colonnesMesures<T extends MesuresParoleDTO>(): ColumnDef<T>[] {
    return [
        { id: "prisesDeParole", header: "Prises de parole", align: "right", cell: (l) => l.prisesDeParole.toLocaleString("fr-FR") },
        { id: "mots", header: "Mots", align: "right", cell: (l) => l.mots.toLocaleString("fr-FR") },
    ];
}

export function colonnesCamps(): ColumnDef<CampParoleDTO>[] {
    return [
        { id: "camp", header: "Camp", align: "left", cell: (c) => celluleCamp(c.camp) },
        { id: "orateurs", header: "Orateurs", align: "right", cell: (c) => c.orateurs.toLocaleString("fr-FR") },
        ...colonnesMesures<CampParoleDTO>(),
    ];
}

export function colonnesOrateurs(): ColumnDef<OrateurParoleDTO>[] {
    return [
        {
            id: "orateur",
            header: "Orateur",
            align: "left",
            // Seuls les députés ont une fiche : le Gouvernement et les autres restent en texte.
            cell: (o) => (o.acteurUid && o.camp !== CAMP_GOUVERNEMENT && o.camp !== CAMP_AUTRES
                ? <Link href={`/deputes/${o.acteurUid}`} className="summary-list-card__link">{o.nom}</Link>
                : o.nom),
        },
        { id: "camp", header: "Camp", align: "left", cell: (o) => celluleCamp(o.camp) },
        ...colonnesMesures<OrateurParoleDTO>(),
    ];
}

export const cleOrateur = (o: OrateurParoleDTO) => `${o.camp}|${o.key}`;
