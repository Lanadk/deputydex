import { CalendarDays, CalendarRange, Gauge, Users2 } from "lucide-react";
import { defineSection } from "@/app/(ui)/section-engine";
import type { PageSection, GroupCardData } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { toMultiSeriesDataset } from "@/app/(ui)/_shared/statistics/data/multi-series-dataset";
import { itemsOf, pct, pointsOf, sansPrefixe, seriesOf } from "@/app/(ui)/_shared/statistics/presence/presence-section.helpers";
import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { GroupeCardDTO } from "@/app/domains/groupes/dto/groupe-card.dto";
import { TOUTES_LEGISLATURES } from "@/app/_shared/statistics/perimetre-legislature";
import { F_PRESENCE_ANNEE_CIVILE, F_PRESENCE_ANNEE_MANDAT, F_PRESENCE_ANNEE_PARLEMENTAIRE, F_PRESENCE_COMMISSION, F_PRESENCE_DEPUTES_PRESENTS, F_PRESENCE_GROUPE, F_PRESENCE_GROUPE_ANNEE, F_PRESENCE_GROUPE_COMMISSION, F_PRESENCE_GROUPE_EXCUSES, F_PRESENCE_GROUPE_JOURS, F_PRESENCE_GROUPE_MOIS, F_PRESENCE_GROUPE_SCRUTINS, F_PRESENCE_GROUPE_SEANCE, F_PRESENCE_JOUR_SEANCE, F_PRESENCE_JOUR_SEMAINE, F_PRESENCE_JOUR_TOUS_LIEUX, F_PRESENCE_JOURS_MOIS, F_PRESENCE_SCRUTINS, F_PRESENCE_SEANCE, F_PRESENCE_TAUX, F_PRESENCE_TAUX_MOIS } from "@/app/(ui)/_shared/statistics/presence/presence-formules";
import { makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, CardConfig, ChartConfig, TableConfig, EntityChartConfig } from "@/app/(ui)/section-engine";
import { GroupCell } from "@/app/(ui)/components/groups/group-cell";

/**
 * Table "présence des groupes" : `groupes.presence` (taux) et
 * `groupes.presence-jours-par-mois` (volume), label = CODE, joints dans le
 * thème + `getGroupesCards` pour le libellé complet.
 */
export type GroupePresenceTableRow = {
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
    "kpi-presence-taux": { displayType: "kpi-card" },
    "kpi-presence-seance": { displayType: "kpi-card" },
    "kpi-presence-commission": { displayType: "kpi-card" },
    "kpi-presence-jours-par-mois": { displayType: "kpi-card" },
    "card-groupes-presence-extremes": { displayType: "group-card-pair" },
} satisfies Record<string, RegistryEntry<CardConfig>>;

const CHARTS = {
    "chart-presence-composantes": {
        title: "Présence, séance, commission, scrutins (en %)",
        theme: "presence",
        displayType: "bar-multi",
    },
    "chart-presence-evolution": {
        title: "Évolution mensuelle du taux de présence",
        theme: "presence",
        displayType: "line",
    },
    "chart-presence-jours-mensuels": {
        title: "Jours de présence d'un·e député·e, en moyenne, par mois",
        subtitle: "Toutes sources : vote, prise de parole, commission",
        theme: "presence",
        displayType: "bar",
    },
    "chart-presence-jour-semaine": {
        title: "Taux de présence selon le jour de la semaine (en %)",
        theme: "presence",
        displayType: "bar-multi",
    },
    "chart-presence-journaliere": {
        title: "Taux de présence, jour par jour (en %)",
        subtitle: "Jours de séance avec au moins un scrutin public",
        theme: "presence",
        displayType: "line-multi",
    },
    "chart-presence-deputes-presents": {
        title: "Nombre de député·es présent·es, jour par jour",
        subtitle: "Vote, prise de parole ou commission — sur 577 sièges",
        theme: "presence",
        displayType: "line",
    },
    "chart-presence-annee-parlementaire": {
        title: "Taux de présence moyen par année parlementaire (en %)",
        subtitle: "Toutes législatures — octobre → septembre, comme les sessions",
        theme: "presence",
        displayType: "line",
    },
    "chart-presence-annee-mandat": {
        title: "Taux de présence moyen par année de mandat (en %)",
        subtitle: "Chaque député depuis sa propre prise de fonction",
        theme: "presence",
        displayType: "bar",
    },
    "chart-presence-annee-civile": {
        title: "Jours de présence par mois, en moyenne, par année civile",
        subtitle: "Toutes législatures — janvier → décembre, une année entamée reste comparable",
        theme: "presence",
        displayType: "line",
    },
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

const METHODE =
    "Un jour est « attendu » quand une séance publique avec au moins un scrutin public (hors motions de censure, " +
    "où seuls les « pour » sont enregistrés) s'est tenue pendant le " +
    "mandat, ou quand le député est convoqué à une réunion d'un organe (commission…) dont il est membre. Il est " +
    "« présent » s'il a voté personnellement (hors délégation), pris la parole en séance ou été noté présent en " +
    "commission. C'est une borne basse : un député assis dans l'hémicycle qui ne vote ni ne parle n'est pas vu.";

/**
 * "La présence des député·es" — vues `agg_*_presence*` de deputydex-data
 * (démarche dans `deputydex-data/src/sql/scripts/presence/README.md`), via
 * les mêmes stats catalogue que le mode avancé (`acteurs.presence-moyenne-*`,
 * `groupes.presence-*`), sur la législature du sélecteur global. Affichées
 * dans le thème « Participation & présence », après le volet participation.
 */
export const PRESENCE_DEPUTES_SECTIONS: PageSection[] = [
    defineSection({
        id: "presence-vue-ensemble",
        label: "La présence à l'Assemblée",
        icon: Gauge,
        description: METHODE,
        cols: 4,
        lazy: false,
        fetch: async ({ legislature: leg }: ThemeParams) => {
            const filters = { filters: { legislature: leg } };
            const [composantes, evolution, jours] = await Promise.all([
                statisticsGateway.fetchStat("acteurs", "presence-moyenne", filters),
                statisticsGateway.fetchStat("acteurs", "presence-moyenne-evolution", filters),
                statisticsGateway.fetchStat("acteurs", "presence-moyenne-jours-mensuels", filters),
            ]);

            const series = seriesOf(composantes).map((s) => ({ ...s, items: s.items.map((i) => ({ ...i, label: sansPrefixe(i.label) })) }));
            const valeur = (prefixe: string) => series[0]?.items.find((i) => i.label.startsWith(prefixe))?.value;
            const joursPoints = pointsOf(jours);
            const moyenneJours = joursPoints.length > 0
                ? Math.round((joursPoints.reduce((s, p) => s + p.value, 0) / joursPoints.length) * 10) / 10
                : null;

            return {
                "kpi-presence-taux": { data: { label: `taux de présence — ${leg}ᵉ législature`, value: pct(valeur("Présence")) } },
                "kpi-presence-seance": { data: { label: "présence en séance (jours avec scrutin)", value: pct(valeur("En séance")) } },
                "kpi-presence-commission": { data: { label: "présence en commission (membres convoqués)", value: pct(valeur("En commission")) } },
                "kpi-presence-jours-par-mois": { data: { label: "jours de présence par mois, en moyenne", value: moyenneJours ?? "—" } },
                "chart-presence-composantes": toMultiSeriesDataset(series),
                "chart-presence-evolution": { data: pointsOf(evolution) },
                "chart-presence-jours-mensuels": { data: joursPoints },
            };
        },
        blocks: [
            { type: "card", colSpan: 1, config: card("kpi-presence-taux") },
            { type: "card", colSpan: 1, config: card("kpi-presence-seance") },
            { type: "card", colSpan: 1, config: card("kpi-presence-commission") },
            { type: "card", colSpan: 1, config: card("kpi-presence-jours-par-mois") },
            // Une seule rangée de 4 KPI : un accordéon sur toute la largeur, pas un sous chaque KPI.
            { type: "formulas", colSpan: 4, formulas: [F_PRESENCE_TAUX, F_PRESENCE_SEANCE, F_PRESENCE_COMMISSION, F_PRESENCE_JOURS_MOIS] },
            { type: "chart", colSpan: 4, config: chart("chart-presence-composantes"), formulas: [F_PRESENCE_TAUX, F_PRESENCE_SEANCE, F_PRESENCE_COMMISSION, F_PRESENCE_SCRUTINS] },
            { type: "chart", colSpan: 4, config: chart("chart-presence-evolution"), formulas: [F_PRESENCE_TAUX_MOIS] },
            { type: "chart", colSpan: 4, config: chart("chart-presence-jours-mensuels"), formulas: [F_PRESENCE_JOURS_MOIS] },
        ],
    }),
    defineSection({
        id: "presence-rythme",
        label: "Le rythme de la semaine parlementaire",
        icon: CalendarDays,
        description:
            "Mardi et mercredi concentrent les votes solennels et les questions au Gouvernement : la présence y " +
            "est la plus forte. Le lundi et le vendredi, beaucoup de député·es sont en circonscription. Jour par " +
            "jour, les jours de séance avec au moins un scrutin public : part des député·es en mandat présent·es en séance, " +
            "part des député·es attendu·es présent·es en séance ou en commission, et nombre de député·es vu·es présent·es.",
        cols: 4,
        lazy: false,
        fetch: async ({ legislature }: ThemeParams) => {
            const filters = { filters: { legislature: legislature } };
            const [semaine, journaliere, presents] = await Promise.all([
                statisticsGateway.fetchStat("acteurs", "presence-moyenne-jour-semaine", filters),
                statisticsGateway.fetchStat("acteurs", "presence-moyenne-journaliere", filters),
                statisticsGateway.fetchStat("acteurs", "presence-moyenne-deputes-presents", filters),
            ]);
            const series = seriesOf(semaine).map((s) => ({ ...s, items: s.items.map((i) => ({ ...i, label: sansPrefixe(i.label) })) }));
            // Après retrait du préfixe, l'ordre lundi → dimanche doit être
            // repris de la série d'origine (le tri alphabétique le casserait).
            const ordre = seriesOf(semaine)[0]?.items.map((i) => sansPrefixe(i.label)) ?? [];
            const dataset = toMultiSeriesDataset(series);
            dataset.data.sort((a, b) => ordre.indexOf(String(a.label)) - ordre.indexOf(String(b.label)));

            return {
                "chart-presence-jour-semaine": dataset,
                "chart-presence-journaliere": toMultiSeriesDataset(seriesOf(journaliere)),
                "chart-presence-deputes-presents": { data: pointsOf(presents) },
            };
        },
        blocks: [
            { type: "chart", colSpan: 4, config: chart("chart-presence-jour-semaine"), formulas: [F_PRESENCE_JOUR_SEMAINE] },
            { type: "chart", colSpan: 4, config: chart("chart-presence-journaliere"), formulas: [F_PRESENCE_JOUR_SEANCE, F_PRESENCE_JOUR_TOUS_LIEUX] },
            { type: "chart", colSpan: 4, config: chart("chart-presence-deputes-presents"), formulas: [F_PRESENCE_DEPUTES_PRESENTS] },
        ],
    }),
    defineSection({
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
    }),
    defineSection({
        id: "presence-annees",
        label: "Présence par année",
        icon: CalendarRange,
        description:
            "Années parlementaire (1er octobre → 30 septembre, comme les sessions) et civile : toutes législatures " +
            "confondues, une seule courbe. Une année coupée par un changement de législature est calculée sur l'année " +
            "entière (jours sommés), et un repère marque le début de chaque législature. Année de mandat : rang de " +
            "l'année dans le mandat de chaque député, depuis sa propre prise de fonction, sur la législature affichée. " +
            "Année civile : jours de présence (toutes sources, attendus ou non) divisés par les mois actifs (août exclu), " +
            "pour qu'une année entamée reste comparable à une année complète.",
        cols: 4,
        lazy: false,
        fetch: async ({ legislature }: ThemeParams) => {
            // Parlementaire et civile : toutes législatures (une année peut chevaucher deux législatures).
            // Mandat : par législature (pas de version combinée, voir la vue).
            const toutes = { filters: { legislature: TOUTES_LEGISLATURES } };
            const legislatureAffichee = { filters: { legislature: legislature } };
            const [parlementaire, mandat, civile] = await Promise.all([
                statisticsGateway.fetchStat("acteurs", "presence-moyenne-taux-annee-parlementaire", toutes),
                statisticsGateway.fetchStat("acteurs", "presence-moyenne-taux-annee-mandat", legislatureAffichee),
                statisticsGateway.fetchStat("acteurs", "presence-moyenne-jours-annee-civile", toutes),
            ]);
            return {
                "chart-presence-annee-parlementaire": { data: pointsOf(parlementaire), markers: parlementaire.markers },
                "chart-presence-annee-mandat": { data: pointsOf(mandat) },
                "chart-presence-annee-civile": { data: pointsOf(civile), markers: civile.markers },
            };
        },
        blocks: [
            { type: "chart", colSpan: 2, config: chart("chart-presence-annee-parlementaire"), formulas: [F_PRESENCE_ANNEE_PARLEMENTAIRE] },
            { type: "chart", colSpan: 2, config: chart("chart-presence-annee-mandat"), formulas: [F_PRESENCE_ANNEE_MANDAT] },
            { type: "chart", colSpan: 4, config: chart("chart-presence-annee-civile"), formulas: [F_PRESENCE_ANNEE_CIVILE] },
        ],
    }),
];
