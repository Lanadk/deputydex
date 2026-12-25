import { ListOrdered } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, TableConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { cleOrateur, colonnesOrateurs } from "@/app/(ui)/components/debats/prises-de-parole/colonnes";
import { libelleCamp } from "@/app/(ui)/components/debats/prises-de-parole/camps";
import { debatsGateway } from "@/app/(ui)/gateways/debats/debats.gateway";
import { sigleCamp } from "@/app/domains/debats/camp";
import type { OrateurParoleDTO } from "@/app/domains/debats/dto/prises-de-parole.dto";

const TABLES = {
    "table-paroles-orateurs": {
        columns: colonnesOrateurs(true),
        getRowKey: cleOrateur,
        pagination: { pageSize: 20 },
        filter: {
            sortOptions: [
                { id: "mots", label: "Le plus de mots", field: "mots", direction: "desc" },
                { id: "prises", label: "Le plus de prises de parole", field: "prisesDeParole", direction: "desc" },
                { id: "temps", label: "Le plus de temps", field: "tempsSecondes", direction: "desc" },
            ],
            filterFields: [{ field: "camp", label: "Camp", type: "select" }],
            selectOptionsFromRows: {
                camp: (rows) => Array.from(new Set(rows.map((r) => r.camp)))
                    .map((camp) => ({ value: camp, label: libelleCamp(camp) }))
                    .sort((a, b) => a.label.localeCompare(b.label, "fr")),
            },
            applyMode: "auto",
        },
    } satisfies RegistryEntry<TableConfig<OrateurParoleDTO>>,
} satisfies Record<string, RegistryEntry<TableConfig<never>>>;

const table = makeRegistryHelper(TABLES, "TableConfig");

export const PAROLES_ORATEURS_SECTION = defineSection({
    id: "paroles-orateurs",
    label: "Qui prend la parole",
    icon: ListOrdered,
    description:
        "Chaque orateur de la législature, députés et membres du Gouvernement. Les rapporteurs et les ministres parlent " +
        "beaucoup par fonction : ils répondent à chaque amendement.",
    cols: 4,
    lazy: true,
    fetch: async ({ legislature }: ThemeParams) => {
        const { orateurs } = await debatsGateway.getPrisesDeParole(legislature);
        return { "table-paroles-orateurs": orateurs };
    },
    blocks: [
        {
            type: "table",
            colSpan: 4,
            ...table("table-paroles-orateurs"),
            title: "La parole de chaque orateur",
            subtitle: "Filtrer sur le Gouvernement ou un groupe ; cliquer sur un député pour ouvrir sa fiche",
            export: {
                filenameBase: "prises-de-parole-orateurs",
                csvColumns: [
                    { header: "Orateur", value: (r) => r.nom },
                    { header: "Camp", value: (r) => sigleCamp(r.camp) },
                    { header: "Prises de parole", value: (r) => r.prisesDeParole },
                    { header: "Mots", value: (r) => r.mots },
                    { header: "Temps estimé (secondes)", value: (r) => r.tempsSecondes ?? "" },
                ],
            },
        },
    ],
});
