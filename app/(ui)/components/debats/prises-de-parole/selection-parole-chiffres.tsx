import React from "react";
import { KpiCardLib } from "@/app/(ui)/component-library/molecules/cards/kpi-card/kpi-card-lib";
import { selectionnerParole, SelectionParole } from "@/app/domains/debats/prises-de-parole-selection";
import type { PrisesDeParoleDTO } from "@/app/domains/debats/dto/prises-de-parole.dto";

/** Prises de parole et mots du groupe ou de l'orateur filtré, et leur part de l'ensemble. */
export function SelectionParoleChiffres({ stats, selection }: Readonly<{ stats: PrisesDeParoleDTO; selection: SelectionParole }>) {
    const { lignes, prisesDeParole, mots } = selectionnerParole(stats, selection);
    if (lignes.length === 0) return <p className="prises-de-parole__note">Aucune prise de parole pour ce filtre.</p>;

    return (
        <div className="prises-de-parole__selection">
            {!selection.orateur && (
                <KpiCardLib kpiValue={lignes.length.toLocaleString("fr-FR")} kpiLabel={lignes.length > 1 ? "orateurs" : "orateur"} />
            )}
            <KpiCardLib
                kpiValue={prisesDeParole.total.toLocaleString("fr-FR")}
                kpiLabel={`prises de parole, ${prisesDeParole.part} % du total`}
            />
            <KpiCardLib kpiValue={mots.total.toLocaleString("fr-FR")} kpiLabel={`mots, ${mots.part} % du total`} />
        </div>
    );
}
