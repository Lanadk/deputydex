import { FileText } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, TableConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { colonnesIssues, csvIssues, TRIS_ISSUES } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/amendements/amendements.helpers";
import { amendementsGateway } from "@/app/(ui)/gateways/amendements/amendements.gateway";
import { AmendementsDossierDTO } from "@/app/domains/amendements/dto/amendements.dto";

const TABLES = {
    "table-amendements-dossiers": {
        columns: [
            { id: "titre", header: "Dossier", align: "left", cell: (r: AmendementsDossierDTO) => r.titre ?? r.dossierUid },
            ...colonnesIssues<AmendementsDossierDTO>(),
        ],
        getRowKey: (r: AmendementsDossierDTO) => r.dossierUid,
        pagination: { pageSize: 15 },
        filter: {
            sortOptions: TRIS_ISSUES.map((tri) => (tri.id === "deposes" ? { ...tri, label: "Les plus amendés" }
                : tri.id === "adoptes" ? { ...tri, label: "Le plus d'adoptés" } : tri)),
            filterFields: [{ field: "titre", label: "Dossier", type: "string" }],
            applyMode: "auto",
        },
    } satisfies RegistryEntry<TableConfig<AmendementsDossierDTO>>,
} satisfies Record<string, RegistryEntry<TableConfig<never>>>;

const table = makeRegistryHelper(TABLES, "TableConfig");

export const AMENDEMENTS_TEXTES_SECTION = defineSection({
    id: "amendements-textes",
    label: "Les textes les plus amendés",
    icon: FileText,
    description: "Par dossier législatif, tous auteurs confondus, en commission et en séance.",
    cols: 4,
    lazy: false,
    fetch: async ({ legislature }: ThemeParams) => {
        const { dossiers } = await amendementsGateway.getAmendements(legislature);
        return { "table-amendements-dossiers": dossiers };
    },
    blocks: [
        {
            type: "table",
            colSpan: 4,
            ...table("table-amendements-dossiers"),
            title: "Les amendements de chaque dossier",
            export: {
                filenameBase: "amendements-dossiers",
                csvColumns: [{ header: "Dossier", value: (r) => r.titre ?? r.dossierUid }, ...csvIssues<AmendementsDossierDTO>()],
            },
        },
    ],
});
