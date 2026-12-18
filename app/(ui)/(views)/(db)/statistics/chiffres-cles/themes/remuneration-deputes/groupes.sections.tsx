import { UsersRound } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { ChartConfig, ParagraphItem, RegistryEntry, TableConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { remunerationGateway } from "@/app/(ui)/gateways/remuneration/remuneration.gateway";
import { GroupeRemunerationDTO } from "@/app/domains/remuneration/dto/remuneration.dto";
import { euros } from "@/app/(ui)/_shared/statistics/remuneration/remuneration-section.helpers";
import { GroupCell } from "@/app/(ui)/components/groups/group-cell";
import { maxBy } from "@/app/_shared/utils/max-by";

/** Tables de la rémunération estimée : DTO (déjà triés par le use-case) + rang. */
export type GroupeRemunerationTableRow = GroupeRemunerationDTO & { rank: number };

const CHARTS = {
    "chart-remuneration-groupes": {
        title: "Brut mensuel moyen d'un·e député·e, par groupe (en €)",
        subtitle: "Du groupe le mieux payé au moins bien payé",
        theme: "remuneration",
        displayType: "bar",
        variant: "parliament-group",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const TABLES = {
    "table-remuneration-groupes": {
        columns: [
            { id: "rank", header: "N°", align: "center", cell: (r: GroupeRemunerationTableRow) => r.rank, width: 48 },
            { id: "groupe", header: "Groupe", align: "left", cell: (r: GroupeRemunerationTableRow) => <GroupCell code={r.groupeCode} label={r.groupeLabel} /> },
            { id: "brut", header: "Brut mensuel moyen", align: "center", cell: (r: GroupeRemunerationTableRow) => euros(r.brutMensuelMoyen) },
            { id: "fonctions", header: "dont fonctions", align: "center", cell: (r: GroupeRemunerationTableRow) => euros(r.indemnitesSpecialesMensuellesMoyennes) },
            { id: "retenue", header: "Retenue moyenne / mois", align: "center", cell: (r: GroupeRemunerationTableRow) => euros(r.retenueMensuelleMoyenne, { centimes: true }) },
            { id: "avec-retenue", header: "Député·es avec retenue", align: "center", cell: (r: GroupeRemunerationTableRow) => `${r.nbDeputesAvecRetenue} sur ${r.nbDeputes}` },
        ],
        getRowKey: (r: GroupeRemunerationTableRow) => r.groupeCode,
    } satisfies RegistryEntry<TableConfig<GroupeRemunerationTableRow>>,
} satisfies Record<string, RegistryEntry<TableConfig<never>>>;

const chart = makeRegistryHelper(CHARTS, "ChartConfig");
const table = makeRegistryHelper(TABLES, "TableConfig");

type GroupesRecitData = { legislature: number; groupes: GroupeRemunerationDTO[] };

/** Récit des groupes : le mieux et le moins bien payé, et pourquoi (fonctions, retenues). */
export function buildGroupesRecit(dto: GroupesRecitData | undefined): ParagraphItem[] {
    const premier = dto?.groupes[0];
    const dernier = dto?.groupes[dto.groupes.length - 1];
    const plusRetenu = maxBy(dto?.groupes ?? [], (g) => g.retenueMensuelleMoyenne);
    if (!dto || !premier || !dernier || !plusRetenu) return [{ type: "text", content: "Données indisponibles pour l'instant." }];
    return [
        {
            type: "highlight",
            content: `${premier.groupeLabel} est le groupe dont les député·es touchent le plus : ${euros(premier.brutMensuelMoyen)} brut par mois en moyenne, dont ${euros(premier.indemnitesSpecialesMensuellesMoyennes)} d'indemnités de fonction.`,
        },
        ...(dernier !== premier
            ? [{
                type: "text" as const,
                content: `À l'autre bout, ${dernier.groupeLabel} : ${euros(dernier.brutMensuelMoyen)} par mois en moyenne. L'écart vient surtout des fonctions rémunérées, réparties entre groupes à la proportionnelle et selon les accords politiques.`,
            }]
            : []),
        {
            type: "text",
            content: `Les retenues pèsent le plus chez ${plusRetenu.groupeLabel} : ${euros(plusRetenu.retenueMensuelleMoyenne)} par mois et par député·e en moyenne (${plusRetenu.nbDeputesAvecRetenue} député·es concerné·es).`,
        },
    ];
}

export const REMUNERATION_GROUPES_SECTION = defineSection({
    id: "remuneration-groupes",
    label: "Quel groupe touche le plus",
    icon: UsersRound,
    description: "Brut mensuel moyen d'un·e député·e de chaque groupe : chaque jour compte pour le groupe du député ce jour-là. Les non-inscrits ne forment pas un groupe et ne sont pas classés.",
    cols: 4,
    lazy: false,
    fetch: async ({ legislature: leg }: ThemeParams) => {
        const groupes = await remunerationGateway.getGroupesRemuneration(leg);
        return {
            "remuneration-groupes-recit": { legislature: leg, groupes } satisfies GroupesRecitData,
            "chart-remuneration-groupes": { data: groupes.map((g) => ({ label: g.groupeCode, value: g.brutMensuelMoyen })) },
            "table-remuneration-groupes": groupes.map((g, i) => ({ ...g, rank: i + 1 })),
        };
    },
    blocks: [
        {
            type: "paragraph",
            colSpan: 4,
            dataId: "remuneration-groupes-recit",
            render: (data) => buildGroupesRecit(data),
        },
        { type: "chart", colSpan: 4, config: chart("chart-remuneration-groupes") },
        {
            type: "table",
            colSpan: 4,
            ...table("table-remuneration-groupes"),
            title: "Rémunération estimée par groupe",
            export: {
                filenameBase: "remuneration-groupes",
                csvColumns: [
                    { header: "N°", value: (r) => r.rank },
                    { header: "Groupe", value: (r) => r.groupeLabel },
                    { header: "Brut mensuel moyen (€)", value: (r) => r.brutMensuelMoyen },
                    { header: "Indemnités de fonction mensuelles moyennes (€)", value: (r) => r.indemnitesSpecialesMensuellesMoyennes },
                    { header: "Retenue mensuelle moyenne (€)", value: (r) => r.retenueMensuelleMoyenne },
                    { header: "Députés avec retenue", value: (r) => r.nbDeputesAvecRetenue },
                    { header: "Députés passés par le groupe", value: (r) => r.nbDeputes },
                ],
            },
        },
    ],
});
