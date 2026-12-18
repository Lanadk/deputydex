import { Vote } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { CardConfig, GroupCardData, ParagraphItem, RegistryEntry, TableConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { GroupeCardDTO } from "@/app/domains/groupes/dto/groupe-card.dto";
import { F_PARTICIPATION_GROUPE } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/participation-presence/participation-presence.formules";
import { GroupCell } from "@/app/(ui)/components/groups/group-cell";

/**
 * Table "participation & présence aux scrutins" : `groupes.participation`
 * a label = CODE (même convention que positions-de-vote/expression-votes) —
 * construite dans le thème + `getGroupesCards` pour le libellé complet.
 * `tauxAbsence` = 100 - `tauxParticipation` (complément exact, pas une
 * nouvelle donnée : un scrutin éligible est soit voté soit non-votant, il
 * n'y a pas de troisième état) — c'est le volet "présence" du thème
 * "Participation & présence", à ne pas confondre avec `tauxParticipation`
 * qui, lui, mesure l'assiduité.
 */
type GroupeParticipationTableRow = { groupeCode: string; groupeLabel: string; tauxParticipation: number; tauxAbsence: number; rank: number };

const CARDS = {
    "card-groupes-participation-extremes": { displayType: "group-card-pair" },
} satisfies Record<string, RegistryEntry<CardConfig>>;

const TABLES = {
    "table-participation-groupes": {
        columns: [
            { id: "rank", header: "N°", align: "center", cell: (r: GroupeParticipationTableRow) => r.rank, width: 48 },
            { id: "groupe", header: "Groupe", align: "left", cell: (r: GroupeParticipationTableRow) => <GroupCell code={r.groupeCode} label={r.groupeLabel} /> },
            { id: "taux", header: "Taux de participation", align: "center", cell: (r: GroupeParticipationTableRow) => `${r.tauxParticipation}%` },
            { id: "absence", header: "Taux d'absence", align: "center", cell: (r: GroupeParticipationTableRow) => `${r.tauxAbsence}%` },
        ],
        getRowKey: (r: GroupeParticipationTableRow) => r.groupeCode,
    } satisfies RegistryEntry<TableConfig<GroupeParticipationTableRow>>,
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

type ParticipationRecitData = {
    legislature: number;
    plusAssidu: GroupeParticipationTableRow | null;
    /** Groupe le moins assidu = mathématiquement aussi le plus absent (complément exact) — un seul champ, pas deux rangs distincts à calculer. */
    moinsAssidu: GroupeParticipationTableRow | null;
};

/**
 * Récit dynamique — deux angles complémentaires du même chiffre :
 * "participation" (le groupe vote effectivement) et "présence"/absence (son
 * complément exact, 100 - participation — pas une donnée distincte, un
 * scrutin éligible est soit voté soit non-votant). "Participation" ici =
 * scrutins où le groupe/député était éligible à voter ET a effectivement
 * pris position (pour/contre/abstention), pas juste "était présent dans
 * l'hémicycle" — voir la méthodologie de `agg_groupes_stats_participation_legislature`
 * côté deputydex-data (moyenne pondérée par les scrutins éligibles).
 */
function buildParticipationRecit(dto: ParticipationRecitData | undefined): ParagraphItem[] {
    if (!dto || (!dto.plusAssidu && !dto.moinsAssidu)) {
        return [{ type: "text", content: "Données indisponibles pour l'instant." }];
    }

    const items: ParagraphItem[] = [
        { type: "text", content: `Données pour la ${dto.legislature}ᵉ législature — participation = scrutins effectivement votés (pour, contre ou abstention) parmi ceux où le groupe était éligible ; absence = le complément, scrutins éligibles mais non-votants.` },
    ];

    if (dto.plusAssidu) {
        items.push({
            type: "highlight",
            content: `${dto.plusAssidu.groupeLabel} est le groupe le plus assidu, avec ${dto.plusAssidu.tauxParticipation}% de scrutins effectivement votés (${dto.plusAssidu.tauxAbsence}% d'absence).`,
        });
    }
    if (dto.moinsAssidu && dto.moinsAssidu.groupeCode !== dto.plusAssidu?.groupeCode) {
        items.push({
            type: "text",
            content: `À l'inverse, ${dto.moinsAssidu.groupeLabel} est le groupe le moins assidu — et donc le plus souvent absent — avec seulement ${dto.moinsAssidu.tauxParticipation}% de participation (${dto.moinsAssidu.tauxAbsence}% d'absence).`,
        });
    }

    return items;
}

export const PARTICIPATION_CLASSEMENT_SECTION = defineSection({
    id: "participation-presence-classement",
    label: "Classement des groupes par participation",
    icon: Vote,
    description: "Être éligible à voter ne veut pas dire voter : certains groupes transforment beaucoup plus souvent cette éligibilité en position exprimée que d'autres — et à l'inverse, sont absents (non-votants) beaucoup moins souvent.",
    cols: 4,
    lazy: false,
    fetch: async ({ legislature: leg }: ThemeParams) => {
        const [stat, cards] = await Promise.all([
            statisticsGateway.fetchStat("groupes", "participation", { filters: { legislature: leg } }),
            groupesGateway.getGroupesCards(leg),
        ]);
        const items = stat.shape === "distribution" ? stat.items : [];

        const tableRows: GroupeParticipationTableRow[] = items.map((item, i) => ({
            groupeCode: item.label,
            groupeLabel: cards.find((c) => c.groupeCode === item.label)?.groupeLabel ?? item.label,
            tauxParticipation: item.value,
            tauxAbsence: Math.round((100 - item.value) * 10) / 10,
            rank: i + 1,
        }));

        const plusAssidu = tableRows[0] ?? null;
        const moinsAssidu = tableRows.at(-1) ?? null;

        const extremes = [
            plusAssidu && toGroupCardData(plusAssidu.groupeCode, cards, "Le plus assidu"),
            moinsAssidu && moinsAssidu.groupeCode !== plusAssidu?.groupeCode && toGroupCardData(moinsAssidu.groupeCode, cards, "Le moins assidu"),
        ].filter((c): c is Exclude<typeof c, false | null | undefined> => !!c);

        return {
            "participation-recit": { legislature: leg, plusAssidu, moinsAssidu },
            "table-participation-groupes": tableRows,
            "card-groupes-participation-extremes": { data: { cards: extremes } },
        };
    },
    blocks: [
        { type: "card", colSpan: 4, config: card("card-groupes-participation-extremes") },
        {
            type: "paragraph",
            colSpan: 4,
            dataId: "participation-recit",
            render: buildParticipationRecit,
        },
        {
            type: "table",
            colSpan: 4,
            ...table("table-participation-groupes"),
            title: "Classement des groupes par taux de participation",
            formulas: [F_PARTICIPATION_GROUPE],
            export: {
                filenameBase: "participation-presence-groupes",
                csvColumns: [
                    { header: "N°", value: (r) => r.rank },
                    { header: "Groupe", value: (r) => r.groupeLabel },
                    { header: "Taux de participation", value: (r) => `${r.tauxParticipation}%` },
                    { header: "Taux d'absence", value: (r) => `${r.tauxAbsence}%` },
                ],
            },
        },
    ],
});
