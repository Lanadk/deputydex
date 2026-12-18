import { Users2 } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { CardConfig, ChartConfig, EntityChartConfig, GroupCardData, RegistryEntry, TableConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { toMultiSeriesDataset } from "@/app/(ui)/_shared/statistics/data/multi-series-dataset";
import { itemsOf, pct, sansPrefixe, seriesOf } from "@/app/(ui)/_shared/statistics/presence/presence-section.helpers";
import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { GroupeCardDTO } from "@/app/domains/groupes/dto/groupe-card.dto";
import { F_PRESENCE_GROUPE, F_PRESENCE_GROUPE_ANNEE, F_PRESENCE_GROUPE_COMMISSION, F_PRESENCE_GROUPE_EXCUSES, F_PRESENCE_GROUPE_JOURS, F_PRESENCE_GROUPE_MOIS, F_PRESENCE_GROUPE_SCRUTINS, F_PRESENCE_GROUPE_SEANCE } from "@/app/(ui)/_shared/statistics/presence/presence-formules";
import { GroupCell } from "@/app/(ui)/components/groups/group-cell";

/**
 * Table "présence des groupes" : `groupes.presence` (taux) et
 * `groupes.presence-jours-par-mois` (volume), label = CODE, joints dans le
 * thème + `getGroupesCards` pour le libellé complet.
 */
type GroupePresenceTableRow = {
    groupeCode: string;
    groupeLabel: string;
    tauxPresence: number;
    /** Composantes (`groupes.presence-composantes`) — null si le groupe n'a pas de jour attendu pour cette composante. */
    tauxSeance: number | null;
    tauxCommission: number | null;
    tauxScrutins: number | null;
    joursParMois: number | null;
    rank: number;
};

const CARDS = {
    "card-groupes-presence-extremes": { displayType: "group-card-pair" },
} satisfies Record<string, RegistryEntry<CardConfig>>;

const CHARTS = {
    "chart-presence-groupes-composantes": {
        title: "Présence en séance, en commission et aux scrutins, par groupe (en %)",
        theme: "presence",
        displayType: "bar-multi",
    },
    "chart-presence-groupes-annee-parlementaire": {
        title: "Jours de présence par mois et par député·e, par groupe et année parlementaire",
        theme: "presence",
        displayType: "bar-multi",
        variant: "parliament-group",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const TABLES = {
    "table-presence-groupes": {
        columns: [
            { id: "rank", header: "N°", align: "center", cell: (r: GroupePresenceTableRow) => r.rank, width: 48 },
            { id: "groupe", header: "Groupe", align: "left", cell: (r: GroupePresenceTableRow) => <GroupCell code={r.groupeCode} label={r.groupeLabel} /> },
            { id: "taux", header: "Taux de présence", align: "center", cell: (r: GroupePresenceTableRow) => `${r.tauxPresence}%` },
            { id: "seance", header: "En séance", align: "center", cell: (r: GroupePresenceTableRow) => pct(r.tauxSeance) },
            { id: "commission", header: "En commission", align: "center", cell: (r: GroupePresenceTableRow) => pct(r.tauxCommission) },
            { id: "scrutins", header: "Scrutins", align: "center", cell: (r: GroupePresenceTableRow) => pct(r.tauxScrutins) },
            { id: "jours", header: "Jours de présence / mois", align: "center", cell: (r: GroupePresenceTableRow) => (r.joursParMois != null ? r.joursParMois : "—") },
        ],
        getRowKey: (r: GroupePresenceTableRow) => r.groupeCode,
    } satisfies RegistryEntry<TableConfig<GroupePresenceTableRow>>,
} satisfies Record<string, RegistryEntry<TableConfig<never>>>;

const ENTITY_CHARTS = {
    "entity-chart-presence-groupe": {
        title: "Évolution mensuelle du taux de présence par groupe",
        subtitle: "Cliquez un groupe pour retirer/remettre sa courbe — chaque jour compte pour le groupe du député ce jour-là.",
        statDomain: "groupes",
        statSlug: "presence-evolution-groupes",
        displayType: "line-multi",
        variant: "parliament-group",
        entityLabel: "Groupes affichés",
    },
} satisfies Record<string, RegistryEntry<EntityChartConfig>>;

const card = makeRegistryHelper(CARDS, "CardConfig");
const chart = makeRegistryHelper(CHARTS, "ChartConfig");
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

export const PRESENCE_GROUPES_SECTION = defineSection({
    id: "presence-groupes",
    label: "Présence par groupe",
    icon: Users2,
    description:
        "Chaque jour compte pour le groupe du député CE JOUR-LÀ (un changement de groupe en cours de " +
        "législature est suivi). Taux pondéré : somme des jours présents ÷ somme des jours attendus de tous " +
        "les membres. Non inscrits exclus du classement.",
    cols: 4,
    lazy: false,
    fetch: async ({ legislature: leg }: ThemeParams) => {
        const filters = { filters: { legislature: leg } };
        const [taux, jours, composantes, annees, cards, groupes] = await Promise.all([
            statisticsGateway.fetchStat("groupes", "presence", filters),
            statisticsGateway.fetchStat("groupes", "presence-jours-par-mois", filters),
            statisticsGateway.fetchStat("groupes", "presence-composantes", filters),
            statisticsGateway.fetchStat("groupes", "presence-annee-parlementaire", filters),
            groupesGateway.getGroupesCards(leg),
            groupesGateway.getGroupesList(leg),
        ]);
        const joursParGroupe = new Map(itemsOf(jours).map((i) => [i.label, i.value]));
        // Une série par composante (« 1 · En séance »…), un item par groupe (label = CODE).
        const parComposante = seriesOf(composantes).map((s) => ({ name: sansPrefixe(s.name), items: s.items }));
        const composante = (nom: string, code: string) =>
            parComposante.find((s) => s.name === nom)?.items.find((i) => i.label === code)?.value ?? null;

        const rows: GroupePresenceTableRow[] = itemsOf(taux).map((item, i) => ({
            groupeCode: item.label,
            groupeLabel: cards.find((c) => c.groupeCode === item.label)?.groupeLabel ?? item.label,
            tauxPresence: item.value,
            tauxSeance: composante("En séance", item.label),
            tauxCommission: composante("En commission", item.label),
            tauxScrutins: composante("Participation aux scrutins", item.label),
            joursParMois: joursParGroupe.get(item.label) ?? null,
            rank: i + 1,
        }));
        const premier = rows[0];
        const dernier = rows.length > 1 ? rows[rows.length - 1] : undefined;
        const extremes = [
            premier && toGroupCardData(premier.groupeCode, cards, "Le plus présent"),
            dernier && toGroupCardData(dernier.groupeCode, cards, "Le moins présent"),
        ].filter((c): c is GroupCardData => !!c);

        return {
            "card-groupes-presence-extremes": { data: { cards: extremes } },
            "table-presence-groupes": rows,
            // Mêmes groupes que le tableau (les vues ne renvoient pas les Non inscrits).
            "chart-presence-groupes-composantes": toMultiSeriesDataset(parComposante),
            "entity-chart-presence-groupe": { entities: groupes.map((g) => ({ code: g.code, label: g.label })) },
            "chart-presence-groupes-annee-parlementaire": toMultiSeriesDataset(seriesOf(annees)),
        };
    },
    blocks: [
        { type: "card", colSpan: 4, config: card("card-groupes-presence-extremes") },
        {
            type: "table",
            colSpan: 4,
            ...table("table-presence-groupes"),
            title: "Classement des groupes par taux de présence",
            formulas: [F_PRESENCE_GROUPE, F_PRESENCE_GROUPE_SEANCE, F_PRESENCE_GROUPE_COMMISSION, F_PRESENCE_GROUPE_SCRUTINS, F_PRESENCE_GROUPE_JOURS],
            export: {
                filenameBase: "presence-groupes",
                csvColumns: [
                    { header: "N°", value: (r) => r.rank },
                    { header: "Groupe", value: (r) => r.groupeLabel },
                    { header: "Taux de présence", value: (r) => `${r.tauxPresence}%` },
                    { header: "En séance", value: (r) => (r.tauxSeance != null ? `${r.tauxSeance}%` : "") },
                    { header: "En commission", value: (r) => (r.tauxCommission != null ? `${r.tauxCommission}%` : "") },
                    { header: "Scrutins", value: (r) => (r.tauxScrutins != null ? `${r.tauxScrutins}%` : "") },
                    { header: "Jours de présence / mois", value: (r) => r.joursParMois ?? "" },
                ],
            },
        },
        {
            type: "chart",
            colSpan: 4,
            config: chart("chart-presence-groupes-composantes"),
            formulas: [F_PRESENCE_GROUPE_SEANCE, F_PRESENCE_GROUPE_COMMISSION, F_PRESENCE_GROUPE_EXCUSES, F_PRESENCE_GROUPE_SCRUTINS],
        },
        { type: "entity-chart", colSpan: 4, config: entityChart("entity-chart-presence-groupe"), formulas: [F_PRESENCE_GROUPE_MOIS] },
        { type: "chart", colSpan: 4, config: chart("chart-presence-groupes-annee-parlementaire"), formulas: [F_PRESENCE_GROUPE_ANNEE] },
    ],
});
