import { History } from "lucide-react";
import { defineSection } from "@/app/(ui)/section-engine";
import type { PageSection, ParagraphItem, GroupCardData } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { GroupeCardDTO } from "@/app/domains/groupes/dto/groupe-card.dto";
import { makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, CardConfig, TableConfig } from "@/app/(ui)/section-engine";
import { GroupCell } from "@/app/(ui)/components/groups/group-cell";

/**
 * Table "ancienneté moyenne des groupes" : `groupes.cumul-mandats` a label =
 * CODE (même convention que cohesion-legislature) — construite dans le thème
 * + `getGroupesCards` pour le libellé complet.
 */
export type GroupeCumulMandatsTableRow = { groupeCode: string; groupeLabel: string; averageCumulatedYears: number; rank: number };

const CARDS = {
    "card-groupes-cumul-mandats-extremes": { displayType: "group-card-pair" },
} satisfies Record<string, RegistryEntry<CardConfig>>;

const TABLES = {
    "table-cumul-mandats-groupes": {
        columns: [
            { id: "rank", header: "N°", align: "center", cell: (r: GroupeCumulMandatsTableRow) => r.rank, width: 48 },
            { id: "groupe", header: "Groupe", align: "left", cell: (r: GroupeCumulMandatsTableRow) => <GroupCell code={r.groupeCode} label={r.groupeLabel} /> },
            { id: "anciennete", header: "Ancienneté moyenne", align: "center", cell: (r: GroupeCumulMandatsTableRow) => `${r.averageCumulatedYears} ans` },
        ],
        getRowKey: (r: GroupeCumulMandatsTableRow) => r.groupeCode,
    } satisfies RegistryEntry<TableConfig<GroupeCumulMandatsTableRow>>,
} satisfies Record<string, RegistryEntry<TableConfig<never>>>;

const card = makeRegistryHelper(CARDS, "CardConfig");
const table = makeRegistryHelper(TABLES, "TableConfig");
function toGroupCardData(code: string, cards: GroupeCardDTO[], caption: string): GroupCardData {
    const found = cards.find((c) => c.groupeCode === code);
    return {
        code,
        libelle: found?.groupeLabel ?? code,
        nbMembers: found?.groupeCountMembers,
        president: found?.groupePresidentFullName,
        sexPresidentType: found?.groupeQualitySexLabel,
        image: found?.groupeImg,
        href: found?.groupeHref ?? `/groupes/${code}`,
        caption,
    };
}

type CumulMandatsRecitData = {
    legislature: number;
    plusAncien: GroupeCumulMandatsTableRow | null;
    moinsAncien: GroupeCumulMandatsTableRow | null;
};

/**
 * Récit dynamique — même précaution de vocabulaire que l'âge
 * (`age-des-deputes/groupes.sections.tsx`) : un groupe n'est pas "ancien", ce sont ses
 * membres qui ont, en moyenne, plus ou moins d'années de siège derrière eux.
 */
function buildCumulMandatsRecit(dto: CumulMandatsRecitData | undefined): ParagraphItem[] {
    if (!dto || (!dto.plusAncien && !dto.moinsAncien)) {
        return [{ type: "text", content: "Données indisponibles pour l'instant." }];
    }

    const items: ParagraphItem[] = [
        {
            type: "text",
            content: `Données pour la ${dto.legislature}ᵉ législature — l'ancienneté d'un·e député·e est le nombre d'années cumulées passées à siéger à l'Assemblée, toutes législatures confondues, puis moyennée sur les membres actuels de chaque groupe.`,
        },
    ];

    if (dto.plusAncien) {
        items.push({
            type: "highlight",
            content: `C'est chez ${dto.plusAncien.groupeLabel} que les membres siègent depuis le plus longtemps, avec ${dto.plusAncien.averageCumulatedYears} ans d'ancienneté en moyenne.`,
        });
    }
    if (dto.moinsAncien && dto.moinsAncien.groupeCode !== dto.plusAncien?.groupeCode) {
        items.push({
            type: "text",
            content: `À l'inverse, ${dto.moinsAncien.groupeLabel} compte les membres les plus récemment arrivés, avec ${dto.moinsAncien.averageCumulatedYears} ans d'ancienneté en moyenne.`,
        });
    }

    return items;
}

/**
 * "Le cumul des mandats" — volet 1 : ancienneté moyenne par groupe. Nouvelle
 * stat catalogue `groupes.cumul-mandats` (scope aggregate, shape
 * distribution, source `agg_groupes_stats_cumul_mandats`), même gabarit que
 * `cohesion-groupes/classement.sections.tsx` (cards d'extrêmes + récit + table).
 *
 * La vue source somme la durée des mandats de type GP (appartenance à un
 * groupe) de chaque membre — c'est une ancienneté en années de siège,
 * bornée par la profondeur historique des législatures chargées en base,
 * pas un nombre de mandats de député (voir
 * `IGroupesStatsRepository.getCumulMandatsParGroupe`). Le volet 2 ("qui
 * cumule le plus de mandats", à titre individuel) n'a pas encore de vue
 * source côté deputydex-data.
 */
export const CUMUL_MANDATS_SECTIONS: PageSection[] = [
    defineSection({
        id: "cumul-mandats-groupes",
        label: "L'ancienneté moyenne par groupe",
        icon: History,
        description: "Nombre moyen d'années passées à l'Assemblée par les membres de chaque groupe. " +
            "Moyenne calculée sur les membres actuels du groupe, à partir de toutes les législatures " +
            "présentes dans nos données.",
        cols: 4,
        lazy: false,
        fetch: async ({ legislature: leg }: ThemeParams) => {
            const [stat, cards] = await Promise.all([
                statisticsGateway.fetchStat("groupes", "cumul-mandats", { filters: { legislature: leg } }),
                groupesGateway.getGroupesCards(leg),
            ]);
            const items = stat.shape === "distribution" ? stat.items : [];

            const tableRows: GroupeCumulMandatsTableRow[] = items.map((item, i) => ({
                groupeCode: item.label,
                groupeLabel: cards.find((c) => c.groupeCode === item.label)?.groupeLabel ?? item.label,
                averageCumulatedYears: item.value,
                rank: i + 1,
            }));

            const plusAncien = tableRows[0] ?? null;
            const moinsAncien = tableRows.at(-1) ?? null;

            const extremes = [
                plusAncien && toGroupCardData(plusAncien.groupeCode, cards, "Ancienneté moyenne la plus élevée"),
                moinsAncien && moinsAncien.groupeCode !== plusAncien?.groupeCode && toGroupCardData(moinsAncien.groupeCode, cards, "Ancienneté moyenne la plus basse"),
            ].filter((c): c is Exclude<typeof c, false | null | undefined> => !!c);

            return {
                "cumul-mandats-recit": { legislature: leg, plusAncien, moinsAncien },
                "table-cumul-mandats-groupes": tableRows,
                "card-groupes-cumul-mandats-extremes": { data: { cards: extremes } },
            };
        },
        blocks: [
            { type: "card", colSpan: 4, config: card("card-groupes-cumul-mandats-extremes") },
            {
                type: "paragraph",
                colSpan: 4,
                dataId: "cumul-mandats-recit",
                render: buildCumulMandatsRecit,
            },
            {
                type: "table",
                colSpan: 4,
                ...table("table-cumul-mandats-groupes"),
                title: "Classement des groupes par ancienneté moyenne",
                export: {
                    filenameBase: "anciennete-groupes",
                    csvColumns: [
                        { header: "N°", value: (r) => r.rank },
                        { header: "Groupe", value: (r) => r.groupeLabel },
                        { header: "Ancienneté moyenne", value: (r) => `${r.averageCumulatedYears} ans` },
                    ],
                },
            },
        ],
    }),
];
