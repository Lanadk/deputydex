import { Megaphone } from "lucide-react";
import { defineSection } from "@/app/(ui)/section-engine";
import type { PageSection, ParagraphItem, GroupCardData } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { GroupeCardDTO } from "@/app/domains/groupes/dto/groupe-card.dto";
import { makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, CardConfig, TableConfig } from "@/app/(ui)/section-engine";
import { GroupCell } from "@/app/(ui)/components/groups/group-cell";

/** Table "expression aux scrutins" : construite dans le thème depuis `groupes.expression-votes` (items label=code/value=taux) + `getGroupesCards` pour le libellé complet — pas de DTO domaine dédié. */
export type GroupeExpressionTableRow = { groupeCode: string; groupeLabel: string; tauxExpressionVotes: number; rank: number };

const CARDS = {
    "card-groupes-expression-extremes": { displayType: "group-card-pair" },
} satisfies Record<string, RegistryEntry<CardConfig>>;

const TABLES = {
    "table-expression-votes-groupes": {
        columns: [
            { id: "rank", header: "N°", align: "center", cell: (r: GroupeExpressionTableRow) => r.rank, width: 48 },
            { id: "groupe", header: "Groupe", align: "left", cell: (r: GroupeExpressionTableRow) => <GroupCell code={r.groupeCode} label={r.groupeLabel} /> },
            { id: "taux", header: "Taux d'expression", align: "center", cell: (r: GroupeExpressionTableRow) => `${r.tauxExpressionVotes}%` },
        ],
        getRowKey: (r: GroupeExpressionTableRow) => r.groupeCode,
    } satisfies RegistryEntry<TableConfig<GroupeExpressionTableRow>>,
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

type ExpressionRecitData = {
    legislature: number;
    plusExpressif: GroupeExpressionTableRow | null;
    moinsExpressif: GroupeExpressionTableRow | null;
};

/** Part d'abstentions parmi les votes du groupe : le complément du taux d'expression. */
function partAbstentions(taux: number): number {
    return Math.round((100 - taux) * 100) / 100;
}

/**
 * Récit dynamique. "S'exprimer" a le sens officiel de l'Assemblée : un
 * suffrage exprimé est un vote pour ou contre. L'abstention est un vote,
 * mais pas un suffrage exprimé ; le groupe qui s'exprime le moins est donc
 * aussi celui qui s'abstient le plus. La présence aux votes (voter ou non)
 * est un autre thème (participation).
 */
function buildExpressionRecit(dto: ExpressionRecitData | undefined): ParagraphItem[] {
    if (!dto || (!dto.plusExpressif && !dto.moinsExpressif)) {
        return [{ type: "text", content: "Données indisponibles pour l'instant." }];
    }

    const items: ParagraphItem[] = [
        { type: "text", content: `Données pour la ${dto.legislature}ᵉ législature, scrutins publics de l'Assemblée hors motions de censure.` },
    ];

    if (dto.plusExpressif) {
        items.push({
            type: "highlight",
            content: `${dto.plusExpressif.groupeLabel} est le groupe qui tranche le plus : ${dto.plusExpressif.tauxExpressionVotes}% des votes de ses député·es sont « pour » ou « contre ».`,
        });
    }
    if (dto.moinsExpressif && dto.moinsExpressif.groupeCode !== dto.plusExpressif?.groupeCode) {
        items.push({
            type: "highlight",
            content: `À l'inverse, ${dto.moinsExpressif.groupeLabel} est celui qui s'abstient le plus : ${partAbstentions(dto.moinsExpressif.tauxExpressionVotes)}% des votes de ses député·es sont des abstentions.`,
        });
    }

    return items;
}

/**
 * "L'expression des votes" : quand les député·es d'un groupe votent, à
 * quelle fréquence tranchent-ils (pour ou contre) plutôt que de s'abstenir ?
 * Stat catalogue `groupes.expression-votes` (source
 * `agg_groupes_stats_expression_votes`).
 */
export const EXPRESSION_VOTES_SECTIONS: PageSection[] = [
    defineSection({
        id: "expression-votes-classement",
        label: "L'expression des votes",
        icon: Megaphone,
        description: "Un suffrage exprimé est un vote « pour » ou « contre ». L'abstention est un vote, " +
            "mais pas un suffrage exprimé : elle ne compte pas dans le calcul de la majorité. " +
            "Le taux d'expression = (votes pour + contre) / (votes pour + contre + abstentions), " +
            "sur les scrutins publics de la législature, hors motions de censure. " +
            "Les député·es absent·es ou non-votant·es (président·e de séance, membres du gouvernement) ne comptent pas : " +
            "la présence aux votes est mesurée dans le thème sur la participation.",
        cols: 4,
        lazy: false,
        fetch: async ({ legislature: leg }: ThemeParams) => {
            const [expressionStat, cards] = await Promise.all([
                statisticsGateway.fetchStat("groupes", "expression-votes", { filters: { legislature: leg } }),
                groupesGateway.getGroupesCards(leg),
            ]);

            const expressionItems = expressionStat.shape === "distribution" ? expressionStat.items : [];
            const tableRows: GroupeExpressionTableRow[] = expressionItems.map((item, i) => ({
                groupeCode: item.label,
                groupeLabel: cards.find((c) => c.groupeCode === item.label)?.groupeLabel ?? item.label,
                tauxExpressionVotes: item.value,
                rank: i + 1,
            }));

            const plusExpressif = tableRows[0] ?? null;
            const moinsExpressif = tableRows.at(-1) ?? null;

            const extremes = [
                plusExpressif && toGroupCardData(plusExpressif.groupeCode, cards, "Tranche le plus (pour ou contre)"),
                moinsExpressif && moinsExpressif.groupeCode !== plusExpressif?.groupeCode && toGroupCardData(moinsExpressif.groupeCode, cards, "S'abstient le plus"),
            ].filter((c): c is Exclude<typeof c, false | null | undefined> => !!c);

            return {
                "expression-votes-recit": {
                    legislature: leg,
                    plusExpressif,
                    moinsExpressif,
                },
                "table-expression-votes-groupes": tableRows,
                "card-groupes-expression-extremes": { data: { cards: extremes } },
            };
        },
        blocks: [
            { type: "card", colSpan: 4, config: card("card-groupes-expression-extremes") },
            {
                type: "paragraph",
                colSpan: 4,
                dataId: "expression-votes-recit",
                render: buildExpressionRecit,
            },
            {
                type: "table",
                colSpan: 4,
                ...table("table-expression-votes-groupes"),
                title: "Classement des groupes par taux d'expression (part des votes pour ou contre)",
                export: {
                    filenameBase: "expression-votes-groupes",
                    csvColumns: [
                        { header: "N°", value: (r) => r.rank },
                        { header: "Groupe", value: (r) => r.groupeLabel },
                        { header: "Taux d'expression", value: (r) => `${r.tauxExpressionVotes}%` },
                    ],
                },
            },
        ],
    }),
];
