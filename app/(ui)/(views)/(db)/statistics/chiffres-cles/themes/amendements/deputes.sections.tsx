import { ListOrdered } from "lucide-react";
import Link from "next/link";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, TableConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { colonnesIssues, csvIssues, TRIS_ISSUES } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/amendements/amendements.helpers";
import { groupeBadge } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/amendements/groupe-badge";
import { compareGroupesGaucheDroite } from "@/app/domains/groupes/constants/groupe-ordre-hemicycle.constants";
import { amendementsGateway } from "@/app/(ui)/gateways/amendements/amendements.gateway";
import { AmendementsDeputeDTO } from "@/app/domains/amendements/dto/amendements.dto";

const nomComplet = (d: AmendementsDeputeDTO) => `${d.prenom ?? ""} ${d.nom ?? ""}`.trim();

const tableDeputes = {
    columns: [
        {
            id: "depute",
            header: "Député·e",
            align: "left" as const,
            cell: (r: AmendementsDeputeDTO) => <Link href={`/deputes/${r.uid}`} className="summary-list-card__link">{nomComplet(r)}</Link>,
        },
        { id: "groupe", header: "Groupe", align: "center" as const, cell: (r: AmendementsDeputeDTO) => groupeBadge(r.groupeCode) },
        ...colonnesIssues<AmendementsDeputeDTO>(),
    ],
    getRowKey: (r: AmendementsDeputeDTO) => r.uid,
    pagination: { pageSize: 15 },
    filter: {
        sortOptions: TRIS_ISSUES,
        filterFields: [{ field: "groupeCode", label: "Groupe", type: "select" as const }],
        selectOptionsFromRows: {
            groupeCode: (rows: AmendementsDeputeDTO[]) => Array.from(new Set(rows.map((r) => r.groupeCode).filter((c): c is string => !!c)))
                .sort(compareGroupesGaucheDroite)
                .map((c) => ({ value: c, label: c })),
        },
        applyMode: "auto" as const,
    },
} satisfies RegistryEntry<TableConfig<AmendementsDeputeDTO>>;

const TABLES = {
    "table-amendements-deputes": tableDeputes,
    "table-amendements-deputes-rapporteurs": tableDeputes,
} satisfies Record<string, RegistryEntry<TableConfig<never>>>;

const table = makeRegistryHelper(TABLES, "TableConfig");

const exportDeputes = (filenameBase: string) => ({
    filenameBase,
    csvColumns: [
        { header: "Député", value: (r: AmendementsDeputeDTO) => nomComplet(r) },
        { header: "Groupe", value: (r: AmendementsDeputeDTO) => r.groupeCode ?? "" },
        ...csvIssues<AmendementsDeputeDTO>(),
    ],
});

export const AMENDEMENTS_DEPUTES_SECTION = defineSection({
    id: "amendements-deputes",
    label: "Qui en dépose et en fait adopter le plus",
    icon: ListOrdered,
    description:
        "Le nombre d'amendements ne dit pas leur portée : certains sont déposés en série pour allonger les débats, " +
        "d'autres sont identiques entre membres d'un même groupe.",
    cols: 4,
    lazy: false,
    fetch: async ({ legislature }: ThemeParams) => {
        const { deputes } = await amendementsGateway.getAmendements(legislature);
        return {
            "table-amendements-deputes": deputes.enSonNom,
            "table-amendements-deputes-rapporteurs": deputes.rapporteurs,
        };
    },
    blocks: [
        {
            type: "table",
            colSpan: 4,
            ...table("table-amendements-deputes"),
            title: "Les député·es, en leur nom",
            subtitle: "Hors amendements déposés comme rapporteur",
            export: exportDeputes("amendements-deputes"),
        },
        {
            type: "table",
            colSpan: 4,
            ...table("table-amendements-deputes-rapporteurs"),
            title: "Les rapporteurs, entre eux",
            subtitle: "Seulement les amendements déposés comme rapporteur",
            export: exportDeputes("amendements-rapporteurs"),
        },
    ],
});
