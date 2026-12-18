import { ListOrdered } from "lucide-react";
import Link from "next/link";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, TableConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { remunerationGateway } from "@/app/(ui)/gateways/remuneration/remuneration.gateway";
import { DeputeRemunerationLigneDTO } from "@/app/domains/remuneration/dto/remuneration.dto";
import { euros } from "@/app/(ui)/_shared/statistics/remuneration/remuneration-section.helpers";

export type DeputeRemunerationTableRow = DeputeRemunerationLigneDTO & { rank: number };

const TABLES = {
    "table-remuneration-deputes": {
        columns: [
            { id: "rank", header: "N°", align: "center", cell: (r: DeputeRemunerationTableRow) => r.rank, width: 48 },
            {
                id: "depute",
                header: "Député·e",
                align: "left",
                cell: (r: DeputeRemunerationTableRow) => <Link href={`/deputes/${r.uid}`} className="summary-list-card__link">{r.nom}</Link>,
            },
            { id: "groupe", header: "Groupe", align: "center", cell: (r: DeputeRemunerationTableRow) => r.groupeCode ?? "—" },
            { id: "brut", header: "Brut mensuel moyen", align: "center", cell: (r: DeputeRemunerationTableRow) => euros(r.brutMensuelMoyen) },
            { id: "fonction", header: "Fonction rémunérée", align: "left", cell: (r: DeputeRemunerationTableRow) => (r.fonctions.length > 0 ? r.fonctions.join(", ") : "—") },
            { id: "retenues", header: "Retenues cumulées", align: "center", cell: (r: DeputeRemunerationTableRow) => (r.retenuesTotal > 0 ? `− ${euros(r.retenuesTotal)}` : "—") },
        ],
        getRowKey: (r: DeputeRemunerationTableRow) => r.uid,
        pagination: { pageSize: 20 },
        filter: {
            sortOptions: [
                { id: "plus-payes", label: "Mieux payé·es d'abord", field: "brutMensuelMoyen", direction: "desc" },
                { id: "moins-payes", label: "Moins bien payé·es d'abord", field: "brutMensuelMoyen", direction: "asc" },
                { id: "retenues", label: "Plus de retenues d'abord", field: "retenuesTotal", direction: "desc" },
            ],
            filterFields: [{ field: "groupeCode", label: "Groupe", type: "select" }],
            selectOptionsFromRows: {
                groupeCode: (rows) => Array.from(new Set(rows.map((r) => r.groupeCode).filter((c): c is string => !!c)))
                    .sort((a, b) => a.localeCompare(b, "fr"))
                    .map((c) => ({ value: c, label: c })),
            },
            applyMode: "auto",
        },
    } satisfies RegistryEntry<TableConfig<DeputeRemunerationTableRow>>,
} satisfies Record<string, RegistryEntry<TableConfig<never>>>;

const table = makeRegistryHelper(TABLES, "TableConfig");

export const REMUNERATION_CLASSEMENT_SECTION = defineSection({
    id: "remuneration-classement",
    label: "Les mieux et les moins bien payé·es",
    icon: ListOrdered,
    description: "Chaque député·e, du brut mensuel moyen le plus élevé au plus bas, avec sa fonction rémunérée et ses retenues sur la législature",
    cols: 4,
    lazy: false,
    fetch: async ({ legislature }: ThemeParams) => {
        const deputes = await remunerationGateway.getDeputesRemuneration(legislature);
        return { "table-remuneration-deputes": deputes.map((d, i) => ({ ...d, rank: i + 1 })) };
    },
    blocks: [
        {
            type: "table",
            colSpan: 4,
            ...table("table-remuneration-deputes"),
            title: "Rémunération estimée de chaque député·e",
            subtitle: "Cliquer sur un·e député·e pour voir le détail sur sa fiche",
            export: {
                filenameBase: "remuneration-deputes",
                csvColumns: [
                    { header: "N°", value: (r) => r.rank },
                    { header: "Député", value: (r) => r.nom },
                    { header: "Groupe", value: (r) => r.groupeCode ?? "" },
                    { header: "Brut mensuel moyen (€)", value: (r) => r.brutMensuelMoyen },
                    { header: "Brut mensuel actuel (€)", value: (r) => r.brutMensuel },
                    { header: "Fonctions", value: (r) => r.fonctions.join(", ") },
                    { header: "Retenues cumulées (€)", value: (r) => r.retenuesTotal },
                ],
            },
        },
    ],
});
