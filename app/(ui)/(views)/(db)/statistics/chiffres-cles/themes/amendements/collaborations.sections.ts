import { Handshake } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { ChartConfig, RadarData, RegistryEntry, TableConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { nombre, pourcent } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/amendements/amendements.helpers";
import { groupeBadge } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/amendements/groupe-badge";
import { startAngleHemicycle } from "@/app/(ui)/_shared/adapter/radar-hemicycle.adapter";
import { compareGroupesGaucheDroite } from "@/app/domains/groupes/constants/groupe-ordre-hemicycle.constants";
import { amendementsGateway } from "@/app/(ui)/gateways/amendements/amendements.gateway";
import { maxBy } from "@/app/_shared/utils/max-by";
import { CosignatureDTO } from "@/app/domains/amendements/dto/amendements.dto";

const groupesPresents = (codes: (string | null)[]) => Array.from(new Set(codes.filter((c): c is string => !!c)))
    .sort(compareGroupesGaucheDroite)
    .map((c) => ({ value: c, label: c }));

const CHARTS = {
    "chart-amendements-cosignatures": {
        title: "Qui co-signe les amendements de chaque groupe ?",
        subtitle: "Un axe par groupe : plus la pointe s'approche du bord, plus il co-signe les amendements du groupe choisi. Sur son propre axe, rien n'est compté.",
        theme: "amendements",
        displayType: "radar",
        variant: "parliament-group",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

/** Une série par groupe auteur : la part de ses amendements co-signée par chacun des autres. */
export function buildCosignaturesRadar(paires: CosignatureDTO[], codes: string[]): RadarData {
    const part = new Map(paires.map((p) => [`${p.groupeCode}|${p.cosignataireCode}`, p.part]));
    const series = codes.map((code) => ({ id: code, label: code, data: codes.map((axe) => part.get(`${code}|${axe}`) ?? 0) }));
    // Affiché d'abord : le groupe le plus co-signé par les autres, dont la forme se lit (les non-inscrits ne sont pas un groupe).
    const total = (serie: { data: number[] }) => serie.data.reduce((somme, v) => somme + v, 0);
    const ouvert = maxBy(series.filter((s) => !s.id.startsWith("NI")), total);
    return {
        axes: codes,
        series,
        // Bord du radar : la plus forte part, arrondie aux 5 % supérieurs.
        max: Math.max(5, Math.ceil(Math.max(0, ...paires.map((p) => p.part)) / 5) * 5),
        valueSuffix: "%",
        defaultSelected: ouvert ? [ouvert.id] : [],
        maxSelected: 4,
        selectLabel: "Amendements du groupe (jusqu'à 4)",
        height: 460,
        coloredAxes: true,
        startAngle: startAngleHemicycle(codes.length),
    };
}

const chart = makeRegistryHelper(CHARTS, "ChartConfig");

const TABLES = {
    "table-amendements-cosignatures": {
        columns: [
            { id: "groupe", header: "Amendements du groupe", align: "left", cell: (r: CosignatureDTO) => groupeBadge(r.groupeCode) },
            { id: "cosignataire", header: "Co-signés par", align: "left", cell: (r: CosignatureDTO) => groupeBadge(r.cosignataireCode) },
            { id: "amendements", header: "Amendements", align: "center", cell: (r: CosignatureDTO) => nombre(r.amendements) },
            { id: "part", header: "Part", align: "center", cell: (r: CosignatureDTO) => pourcent(r.part) },
        ],
        getRowKey: (r: CosignatureDTO) => `${r.groupeCode}-${r.cosignataireCode}`,
        pagination: { pageSize: 15 },
        filter: {
            sortOptions: [
                { id: "part", label: "Plus fortes parts", field: "part", direction: "desc" },
                { id: "volume", label: "Plus nombreux", field: "amendements", direction: "desc" },
            ],
            filterFields: [
                { field: "groupeCode", label: "Groupe", type: "select" },
                { field: "cosignataireCode", label: "Co-signataire", type: "select" },
            ],
            selectOptionsFromRows: {
                groupeCode: (rows) => groupesPresents(rows.map((r) => r.groupeCode)),
                cosignataireCode: (rows) => groupesPresents(rows.map((r) => r.cosignataireCode)),
            },
            applyMode: "auto",
        },
    } satisfies RegistryEntry<TableConfig<CosignatureDTO>>,
} satisfies Record<string, RegistryEntry<TableConfig<never>>>;

const table = makeRegistryHelper(TABLES, "TableConfig");

export const AMENDEMENTS_COLLABORATIONS_SECTION = defineSection({
    id: "amendements-collaborations",
    label: "Qui travaille avec qui",
    icon: Handshake,
    description:
        "Les amendements d'un groupe co-signés par au moins un membre d'un autre. La part se lit dans un sens : elle porte " +
        "sur les amendements du premier groupe. Amendements de rapporteur non comptés.",
    cols: 4,
    lazy: false,
    fetch: async ({ legislature }: ThemeParams) => {
        const { cosignatures, groupes } = await amendementsGateway.getAmendements(legislature);
        const codes = groupes.enSonNom.map((g) => g.groupeCode).filter((c): c is string => !!c);
        return {
            "chart-amendements-cosignatures": buildCosignaturesRadar(cosignatures, codes),
            "table-amendements-cosignatures": cosignatures,
        };
    },
    blocks: [
        { type: "chart", colSpan: 4, config: chart("chart-amendements-cosignatures") },
        {
            type: "table",
            colSpan: 4,
            ...table("table-amendements-cosignatures"),
            title: "Les co-signatures d'un groupe à l'autre",
            subtitle: "Part des amendements d'un groupe co-signés par un autre",
            export: {
                filenameBase: "amendements-cosignatures",
                csvColumns: [
                    { header: "Groupe", value: (r) => r.groupeCode ?? "" },
                    { header: "Co-signé par", value: (r) => r.cosignataireCode ?? "" },
                    { header: "Amendements", value: (r) => r.amendements },
                    { header: "Part (%)", value: (r) => r.part },
                ],
            },
        },
    ],
});
