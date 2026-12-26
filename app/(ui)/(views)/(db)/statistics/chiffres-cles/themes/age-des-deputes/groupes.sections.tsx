import { REGLE_AGE } from "@/app/_shared/statistics/regle-age";
import { Users } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { ParagraphItem, GroupCardData, RegistryEntry, CardConfig, TableConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";
import { GroupeCardDTO } from "@/app/domains/groupes/dto/groupe-card.dto";
import { GroupeAgeRowDTO, GroupesAgeDTO } from "@/app/domains/groupes/dto/groupes-age.dto";
import { GroupCell } from "@/app/(ui)/components/groups/group-cell";

type GroupeAgeTableRow = GroupeAgeRowDTO & { rank: number };

const CARDS = {
    "card-groupes-age-extremes": { displayType: "group-card-pair" },
} satisfies Record<string, RegistryEntry<CardConfig>>;
const TABLES = {
    "table-age-groupes": {
        columns: [
            { id: "rank", header: "N°", align: "center", cell: (r: GroupeAgeTableRow) => r.rank, width: 48 },
            { id: "groupe", header: "Groupe", align: "left", cell: (r: GroupeAgeTableRow) => <GroupCell code={r.groupeCode} label={r.groupeLabel} /> },
            { id: "age-moyen", header: "Âge moyen", align: "center", cell: (r: GroupeAgeTableRow) => `${r.averageAge} ans` },
        ],
        getRowKey: (r: GroupeAgeTableRow) => r.groupeCode,
    } satisfies RegistryEntry<TableConfig<GroupeAgeTableRow>>,
} satisfies Record<string, RegistryEntry<TableConfig<never>>>;

const card = makeRegistryHelper(CARDS, "CardConfig");
const table = makeRegistryHelper(TABLES, "TableConfig");
/**
 * Même principe que `toGroupCardData` dans `feminisation-groupes/classement.sections.tsx`
 * : `GroupeAgeRowDTO` (âge moyen) n'a ni président, ni photo, ni couleur —
 * seul `getGroupesCards` les a. Zéro nouveau backend, juste un second fetch
 * en parallèle.
 */
function toGroupCardData(row: GroupeAgeRowDTO, cards: GroupeCardDTO[], caption: string): GroupCardData {
    const found = cards.find((c) => c.groupeCode === row.groupeCode);
    return {
        code: row.groupeCode,
        libelle: row.groupeLabel,
        nbMembers: found?.groupeCountMembers,
        president: found?.groupePresidentFullName,
        sexPresidentType: found?.groupeQualitySexLabel,
        image: found?.groupeImg,
        href: found?.groupeHref ?? `/groupes/${row.groupeCode}`,
        caption,
    };
}

type GroupeAgeRecitData = { legislature: number } & GroupesAgeDTO;

/**
 * Récit dynamique côté groupes — attention au vocabulaire : ce n'est pas "le
 * groupe le plus jeune" (ça personnifierait le groupe), mais "le groupe dont
 * la moyenne d'âge est la plus basse/élevée" — la nuance compte, un groupe
 * n'a pas d'âge, ses membres oui.
 */
function buildGroupeAgeRecit(dto: GroupeAgeRecitData | undefined): ParagraphItem[] {
    if (!dto || dto.groupes.length === 0) return [{ type: "text", content: "Données indisponibles pour l'instant." }];

    const items: ParagraphItem[] = [
        { type: "text", content: `Données pour la ${dto.legislature}ᵉ législature.` },
    ];

    if (dto.plusJeune) {
        items.push({
            type: "highlight",
            content: `${dto.plusJeune.groupeLabel} est le groupe dont la moyenne d'âge est la plus basse, avec ${dto.plusJeune.averageAge} ans en moyenne.`,
        });
    }
    if (dto.plusAge && dto.plusAge.groupeCode !== dto.plusJeune?.groupeCode) {
        items.push({
            type: "highlight",
            content: `À l'inverse, c'est chez ${dto.plusAge.groupeLabel} que la moyenne d'âge est la plus élevée, avec ${dto.plusAge.averageAge} ans en moyenne.`,
        });
    }

    if (items.length === 1) {
        items.push({ type: "text", content: "Pas assez de données d'âge pour dégager une tendance sur cette législature." });
    }

    return items;
}

export const AGE_GROUPES_SECTION = defineSection({
        id: "age-des-deputes-groupes",
        label: "L'âge moyen par groupe",
        icon: Users,
        description: "La moyenne d'âge des groupes parlementaires n'est pas la même d'un groupe à l'autre — " +
            "moyenne calculée sur l'âge de chaque membre du groupe, pas sur l'âge à son élection. " + REGLE_AGE,
        cols: 4,
        lazy: false,
        fetch: async ({ legislature: leg }: ThemeParams) => {
            const [groupesAge, groupesCards] = await Promise.all([
                groupesGateway.getGroupesAge(leg),
                groupesGateway.getGroupesCards(leg),
            ]);
            const tableRows: GroupeAgeTableRow[] = groupesAge.groupes.map((g, i) => ({ ...g, rank: i + 1 }));

            const groupeExtremes = [
                groupesAge.plusJeune && toGroupCardData(groupesAge.plusJeune, groupesCards, "Moyenne d'âge la plus basse"),
                groupesAge.plusAge &&
                groupesAge.plusAge.groupeCode !== groupesAge.plusJeune?.groupeCode &&
                toGroupCardData(groupesAge.plusAge, groupesCards, "Moyenne d'âge la plus élevée"),
            ].filter((c): c is Exclude<typeof c, false | null | undefined> => !!c);

            return {
                "groupe-age-recit": { legislature: leg, ...groupesAge },
                "table-age-groupes": tableRows,
                "card-groupes-age-extremes": { data: { cards: groupeExtremes } },
            };
        },
        blocks: [
            { type: "card", colSpan: 4, config: card("card-groupes-age-extremes") },
            {
                type: "paragraph",
                colSpan: 4,
                dataId: "groupe-age-recit",
                render: buildGroupeAgeRecit,
            },
            {
                type: "table",
                colSpan: 4,
                ...table("table-age-groupes"),
                title: "Classement des groupes par âge moyen",
                export: {
                    filenameBase: "age-groupes",
                    csvColumns: [
                        { header: "N°", value: (r) => r.rank },
                        { header: "Groupe", value: (r) => r.groupeLabel },
                        { header: "Âge moyen", value: (r) => `${r.averageAge} ans` },
                    ],
                },
            },
        ],
});
