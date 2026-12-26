import { Landmark } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { ChartConfig, RegistryEntry, TableConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { remunerationGateway } from "@/app/(ui)/gateways/remuneration/remuneration.gateway";
import { AssembleeRemunerationSessionDTO } from "@/app/domains/remuneration/dto/remuneration.dto";
import { alerteRetenuesNonAppliquees, euros, explicationRetenues, sessionExemple } from "@/app/(ui)/_shared/statistics/remuneration/remuneration-section.helpers";
import { pct } from "@/app/(ui)/_shared/statistics/presence/presence-section.helpers";

const CHARTS = {
    "chart-remuneration-sessions": {
        title: "Député·es avec une retenue, par session",
        subtitle: "Participation aux votes solennels sous les 2/3 (un tiers) ou sous la moitié (deux tiers)",
        theme: "remuneration",
        displayType: "bar-multi",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const TABLES = {
    "table-remuneration-sessions": {
        columns: [
            { id: "session", header: "Session", align: "left", cell: (r: AssembleeRemunerationSessionDTO) => (r.enCours ? `${r.session} (en cours)` : r.session) },
            { id: "scrutins", header: "Votes solennels", align: "center", cell: (r: AssembleeRemunerationSessionDTO) => r.scrutinsSolennels },
            { id: "taux", header: "Participation moyenne", align: "center", cell: (r: AssembleeRemunerationSessionDTO) => pct(r.tauxParticipationMoyen) },
            { id: "tiers", header: "Retenue d'un tiers", align: "center", cell: (r: AssembleeRemunerationSessionDTO) => r.nbDeputesRetenueTiers },
            { id: "deux-tiers", header: "Retenue de deux tiers", align: "center", cell: (r: AssembleeRemunerationSessionDTO) => r.nbDeputesRetenueDeuxTiers },
            { id: "montant", header: "Montant retenu", align: "center", cell: (r: AssembleeRemunerationSessionDTO) => euros(r.retenuesTotal) },
        ],
        getRowKey: (r: AssembleeRemunerationSessionDTO) => r.session,
    } satisfies RegistryEntry<TableConfig<AssembleeRemunerationSessionDTO>>,
} satisfies Record<string, RegistryEntry<TableConfig<never>>>;

const chart = makeRegistryHelper(CHARTS, "ChartConfig");
const table = makeRegistryHelper(TABLES, "TableConfig");

/** Barres empilées : députés à retenue d'un tiers et de deux tiers, session par session. */
export function sessionsChart(sessions: AssembleeRemunerationSessionDTO[]) {
    return {
        data: sessions.map((s) => ({
            label: s.enCours ? `${s.session} (en cours)` : s.session,
            tiers: s.nbDeputesRetenueTiers,
            deuxTiers: s.nbDeputesRetenueDeuxTiers,
        })),
        series: [
            { dataKey: "tiers", label: "Retenue d'un tiers", stack: "retenues" },
            { dataKey: "deuxTiers", label: "Retenue de deux tiers", stack: "retenues" },
        ],
    };
}

export const REMUNERATION_RETENUES_SECTION = defineSection({
    id: "remuneration-retenues",
    label: "Les retenues, session par session",
    icon: Landmark,
    description: "Combien de député·es ont pris part à moins des 2/3 (retenue d'un tiers de l'indemnité de fonction) ou de la moitié (deux tiers) des votes solennels de chaque session",
    cols: 4,
    lazy: false,
    fetch: async ({ legislature }: ThemeParams) => {
        const a = await remunerationGateway.getAssembleeRemuneration(legislature);
        return {
            "remuneration-seuils": { legislature, exemple: sessionExemple(a.sessions, (s) => s.scrutinsSolennels) },
            "chart-remuneration-sessions": sessionsChart(a.sessions),
            "table-remuneration-sessions": a.sessions,
        };
    },
    blocks: [
        {
            type: "paragraph",
            colSpan: 4,
            dataId: "remuneration-seuils",
            render: (data) => [...alerteRetenuesNonAppliquees(data?.legislature), ...explicationRetenues(data)],
        },
        { type: "chart", colSpan: 4, config: chart("chart-remuneration-sessions") },
        {
            type: "table",
            colSpan: 4,
            ...table("table-remuneration-sessions"),
            title: "Retenues par session",
            subtitle: "La session en cours est provisoire : son palier dépend des votes solennels à venir",
        },
    ],
});
