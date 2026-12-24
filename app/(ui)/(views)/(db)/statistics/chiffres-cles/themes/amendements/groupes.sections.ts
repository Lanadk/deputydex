import { Users } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, TableConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { colonnesIssues, csvIssues, TRIS_ISSUES } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/amendements/amendements.helpers";
import { groupeBadge } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/amendements/groupe-badge";
import { amendementsGateway } from "@/app/(ui)/gateways/amendements/amendements.gateway";
import { AmendementsGroupeDTO } from "@/app/domains/amendements/dto/amendements.dto";

const tableGroupes = {
    columns: [
        { id: "groupe", header: "Groupe", align: "left" as const, cell: (r: AmendementsGroupeDTO) => groupeBadge(r.groupeCode) },
        ...colonnesIssues<AmendementsGroupeDTO>(),
    ],
    getRowKey: (r: AmendementsGroupeDTO) => r.groupeUid,
    pagination: { pageSize: 20 },
    filter: { sortOptions: TRIS_ISSUES, filterFields: [], applyMode: "auto" as const },
} satisfies RegistryEntry<TableConfig<AmendementsGroupeDTO>>;

const TABLES = {
    "table-amendements-groupes": tableGroupes,
    "table-amendements-groupes-rapporteurs": tableGroupes,
} satisfies Record<string, RegistryEntry<TableConfig<never>>>;

const table = makeRegistryHelper(TABLES, "TableConfig");

const exportGroupes = (filenameBase: string) => ({
    filenameBase,
    csvColumns: [{ header: "Groupe", value: (r: AmendementsGroupeDTO) => r.groupeCode ?? "" }, ...csvIssues<AmendementsGroupeDTO>()],
});

export const AMENDEMENTS_GROUPES_SECTION = defineSection({
    id: "amendements-groupes",
    label: "Quel groupe fait passer ses amendements",
    icon: Users,
    description: "Les amendements des membres de chaque groupe, selon qu'ils les déposent en leur nom ou comme rapporteur.",
    cols: 4,
    lazy: false,
    fetch: async ({ legislature }: ThemeParams) => {
        const { groupes } = await amendementsGateway.getAmendements(legislature);
        return {
            "table-amendements-groupes": groupes.enSonNom,
            "table-amendements-groupes-rapporteurs": groupes.rapporteurs,
        };
    },
    blocks: [
        {
            type: "table",
            colSpan: 4,
            ...table("table-amendements-groupes"),
            title: "Déposés en leur nom",
            subtitle: "Hors amendements de rapporteur, comparés juste en dessous",
            export: exportGroupes("amendements-groupes"),
        },
        {
            type: "table",
            colSpan: 4,
            ...table("table-amendements-groupes-rapporteurs"),
            title: "Déposés comme rapporteur",
            subtitle: "Un groupe n'en a que s'il compte des rapporteurs : les volumes sont bien plus faibles",
            export: exportGroupes("amendements-groupes-rapporteurs"),
        },
    ],
});
