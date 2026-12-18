import { Vote, Users2 } from "lucide-react";
import { defineSection } from "@/app/(ui)/section-engine";
import type { PageSection, ParagraphItem, GroupCardData } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { GroupeCardDTO } from "@/app/domains/groupes/dto/groupe-card.dto";
import { makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, CardConfig, TableConfig, EntityChartConfig } from "@/app/(ui)/section-engine";
import { GroupCell } from "@/app/(ui)/components/groups/group-cell";

/**
 * Table "cohesion des groupes" : `groupes.cohesion-legislature` (part des
 * votes alignes, en %) et `groupes.cohesion-hix-legislature` (indice de Hix,
 * sur 100), label = CODE (meme convention que positions-de-vote/
 * expression-votes/participation) - construite dans le theme +
 * `getGroupesCards` pour le libelle complet.
 */
export type GroupeCohesionTableRow = { groupeCode: string; groupeLabel: string; tauxAlignement: number; indiceHix: number | null; rank: number };

const CARDS = {
    "card-groupes-cohesion-extremes": { displayType: "group-card-pair" },
} satisfies Record<string, RegistryEntry<CardConfig>>;

const TABLES = {
    "table-cohesion-groupes": {
        columns: [
            { id: "rank", header: "N°", align: "center", cell: (r: GroupeCohesionTableRow) => r.rank, width: 48 },
            { id: "groupe", header: "Groupe", align: "left", cell: (r: GroupeCohesionTableRow) => <GroupCell code={r.groupeCode} label={r.groupeLabel} /> },
            { id: "taux", header: "Votes alignés", align: "center", cell: (r: GroupeCohesionTableRow) => `${r.tauxAlignement}%` },
            { id: "hix", header: "Indice de Hix (sur 100)", align: "center", cell: (r: GroupeCohesionTableRow) => r.indiceHix ?? "-" },
        ],
        getRowKey: (r: GroupeCohesionTableRow) => r.groupeCode,
    } satisfies RegistryEntry<TableConfig<GroupeCohesionTableRow>>,
} satisfies Record<string, RegistryEntry<TableConfig<never>>>;

const ENTITY_CHARTS = {
    "entity-chart-cohesion-groupe": {
        title: "Part des votes alignés sur le groupe, mois par mois (en %)",
        subtitle: "Cliquez un groupe pour retirer/remettre sa courbe — la liste inclut les Non inscrits et les groupes renommés/dissous en cours de législature (ex: UDR → UDDPLR), chacun avec sa propre période.",
        statDomain: "groupes",
        statSlug: "cohesion-evolution-groupes",
        displayType: "line-multi",
        variant: "parliament-group",
        entityLabel: "Groupes affichés",
    },
} satisfies Record<string, RegistryEntry<EntityChartConfig>>;

const card = makeRegistryHelper(CARDS, "CardConfig");
const table = makeRegistryHelper(TABLES, "TableConfig");
const entityChart = makeRegistryHelper(ENTITY_CHARTS, "EntityChartConfig");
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

type CohesionRecitData = {
    legislature: number;
    plusCohesif: GroupeCohesionTableRow | null;
    moinsCohesif: GroupeCohesionTableRow | null;
};

/**
 * Récit dynamique — deux extrêmes du même classement : le groupe le plus
 * "uni" (ses membres suivent le plus souvent la position du groupe) et le
 * moins uni. La part des votes alignés est mise en avant ; l'indice de Hix
 * est donné à côté, avec sa définition.
 */
function buildCohesionRecit(dto: CohesionRecitData | undefined): ParagraphItem[] {
    if (!dto || (!dto.plusCohesif && !dto.moinsCohesif)) {
        return [{ type: "text", content: "Données indisponibles pour l'instant." }];
    }

    const items: ParagraphItem[] = [
        {
            type: "text",
            content: `Données pour la ${dto.legislature}ᵉ législature. Sur chaque scrutin, la position majoritaire d'un groupe est celle (pour, contre ou abstention) que ses membres ont le plus choisie ; la cohésion est la part des votes du groupe qui suivent cette position. Seuls comptent les scrutins publics de l'Assemblée où au moins 5 membres du groupe ont voté (motions de censure et Congrès exclus).`,
        },
    ];

    if (dto.plusCohesif) {
        items.push({
            type: "highlight",
            content: `${dto.plusCohesif.groupeLabel} est le groupe le plus uni : en moyenne, ${dto.plusCohesif.tauxAlignement}% des votes de ses membres suivent la position majoritaire du groupe.`,
        });
    }
    if (dto.moinsCohesif && dto.moinsCohesif.groupeCode !== dto.plusCohesif?.groupeCode) {
        items.push({
            type: "text",
            content: `À l'inverse, ${dto.moinsCohesif.groupeLabel} est celui où les membres s'écartent le plus souvent de la ligne du groupe, avec ${dto.moinsCohesif.tauxAlignement}% de votes alignés.`,
        });
    }

    items.push({
        type: "callout",
        variant: "info",
        title: "Et l'indice de Hix ?",
        paragraphs: [
            "Les politistes mesurent souvent la cohésion avec l'indice de Hix, Noury et Roland (Agreement Index) : " +
            "100 quand tout le groupe vote pareil, 0 quand il se partage en trois tiers égaux entre pour, contre et abstention.",
            "Il est plus sévère que la part des votes alignés : un groupe à 8 pour et 2 contre a 80 % de votes alignés, " +
            "mais un indice de 70. Le classement des groupes est le même ; l'indice figure dans la dernière colonne du tableau.",
        ],
    });

    return items;
}

/**
 * "La cohésion des groupes" — à quel point les membres d'un même groupe
 * votent-ils ensemble. Stats catalogue : `groupes.cohesion-legislature`
 * (part des votes alignés, mise en avant) et `groupes.cohesion-hix-legislature`
 * (indice de Hix, en complément), source `agg_groupes_stats_cohesion_legislature`,
 * pour le classement ; `groupes.cohesion-evolution-groupes` (source
 * `agg_groupes_stats_cohesion_mensuelle`) pour l'évolution superposée par
 * groupe — même principe que `participation-presence.sections.ts`.
 * Définition des deux mesures : agg_groupes_stats_cohesion_legislature.sql
 * côté deputydex-data.
 */
export const COHESION_GROUPES_SECTIONS: PageSection[] = [
    defineSection({
        id: "cohesion-groupes-classement",
        label: "Classement des groupes par cohésion",
        icon: Vote,
        description: "Part des votes des membres d'un groupe qui suivent la position majoritaire du groupe " +
            "(pour, contre ou abstention), sur les scrutins où au moins 5 de ses membres ont voté.",
        cols: 4,
        lazy: false,
        fetch: async ({ legislature: leg }: ThemeParams) => {
            const filters = { filters: { legislature: leg } };
            const [stat, hix, cards] = await Promise.all([
                statisticsGateway.fetchStat("groupes", "cohesion-legislature", filters),
                statisticsGateway.fetchStat("groupes", "cohesion-hix-legislature", filters),
                groupesGateway.getGroupesCards(leg),
            ]);
            const items = stat.shape === "distribution" ? stat.items : [];
            const hixParGroupe = new Map((hix.shape === "distribution" ? hix.items : []).map((item) => [item.label, item.value]));

            const tableRows: GroupeCohesionTableRow[] = items.map((item, i) => ({
                groupeCode: item.label,
                groupeLabel: cards.find((c) => c.groupeCode === item.label)?.groupeLabel ?? item.label,
                tauxAlignement: item.value,
                indiceHix: hixParGroupe.get(item.label) ?? null,
                rank: i + 1,
            }));

            const plusCohesif = tableRows[0] ?? null;
            const moinsCohesif = tableRows.at(-1) ?? null;

            const extremes = [
                plusCohesif && toGroupCardData(plusCohesif.groupeCode, cards, "Le plus uni"),
                moinsCohesif && moinsCohesif.groupeCode !== plusCohesif?.groupeCode && toGroupCardData(moinsCohesif.groupeCode, cards, "Le moins uni"),
            ].filter((c): c is Exclude<typeof c, false | null | undefined> => !!c);

            return {
                "cohesion-recit": { legislature: leg, plusCohesif, moinsCohesif },
                "table-cohesion-groupes": tableRows,
                "card-groupes-cohesion-extremes": { data: { cards: extremes } },
            };
        },
        blocks: [
            { type: "card", colSpan: 4, config: card("card-groupes-cohesion-extremes") },
            {
                type: "paragraph",
                colSpan: 4,
                dataId: "cohesion-recit",
                render: buildCohesionRecit,
            },
            {
                type: "table",
                colSpan: 4,
                ...table("table-cohesion-groupes"),
                title: "Classement des groupes par part de votes alignés",
                export: {
                    filenameBase: "cohesion-groupes",
                    csvColumns: [
                        { header: "N°", value: (r) => r.rank },
                        { header: "Groupe", value: (r) => r.groupeLabel },
                        { header: "Votes alignés", value: (r) => `${r.tauxAlignement}%` },
                        { header: "Indice de Hix (sur 100)", value: (r) => r.indiceHix ?? "" },
                    ],
                },
            },
        ],
    }),
    defineSection({
        id: "cohesion-groupes-evolution",
        label: "Évolution de la cohésion par groupe",
        icon: Users2,
        description: "Tous les groupes sont superposés par défaut — cliquez un groupe pour retirer ou remettre " +
            "sa courbe à la volée, y compris les groupes renommés ou dissous en cours de législature " +
            "(ex: SOC-NUPES → SOC en 16ᵉ législature), chacun avec sa propre période.",
        cols: 4,
        lazy: false,
        fetch: async ({ legislature: leg }: ThemeParams) => {
            const groupes = await groupesGateway.getGroupesList(leg);

            return {
                "entity-chart-cohesion-groupe": { entities: groupes.map((g) => ({ code: g.code, label: g.label })) },
            };
        },
        blocks: [
            { type: "entity-chart", colSpan: 4, config: entityChart("entity-chart-cohesion-groupe") },
        ],
    }),
];
