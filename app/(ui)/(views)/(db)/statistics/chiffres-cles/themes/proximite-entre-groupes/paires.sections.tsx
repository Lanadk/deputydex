import { Network } from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { ParagraphItem, GroupCardData, RadarData, RegistryEntry, CardConfig, ChartConfig, TableConfig } from "@/app/(ui)/section-engine";
import { ThemeParams } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/theme-params.types";
import { fetchProximite, ProximiteRecitData } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes/proximite-entre-groupes/proximite-entre-groupes.helpers";
import { GroupeCardDTO } from "@/app/domains/groupes/dto/groupe-card.dto";
import { GroupeProximitePaireDTO } from "@/app/domains/groupes/dto/groupes-proximite.dto";
import type { RadarSeriesLib } from "@/app/(ui)/component-library/molecules/chart/radar-chart/radar-chart-lib";
import { maxBy } from "@/app/_shared/utils/max-by";
import { GroupCell } from "@/app/(ui)/components/groups/group-cell";

/**
 * Table "proximité entre groupes" : une ligne par PAIRE de groupes — le DTO +
 * le rang (DTO déjà trié par proximité décroissante) + `groupes` (les deux
 * codes) pour le filtre "Groupe" : un champ tableau matche si l'un OU l'autre
 * côté de la paire correspond (voir `applyFilterBarQueryClient`).
 */
export type GroupeProximitePaireTableRow = GroupeProximitePaireDTO & { rank: number; groupes: string[] };

/** Options du filtre "Groupe" : les groupes présents dans les paires chargées (donc ceux de LA législature affichée), triés par libellé. */
function groupeOptionsFromPaires(rows: GroupeProximitePaireTableRow[]): { value: string; label: string }[] {
    const byCode = new Map<string, string>();
    for (const r of rows) {
        byCode.set(r.groupeACode, r.groupeALabel);
        byCode.set(r.groupeBCode, r.groupeBLabel);
    }
    return Array.from(byCode, ([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label, "fr"));
}

const CARDS = {
    "card-groupes-proximite-plus-proches": { displayType: "group-card-pair" },
    "card-groupes-proximite-plus-eloignes": { displayType: "group-card-pair" },
} satisfies Record<string, RegistryEntry<CardConfig>>;

const CHARTS = {
    "chart-proximite-radar": {
        title: "Avec qui vote chaque groupe ?",
        subtitle: "Un axe par groupe : plus la pointe s'approche du bord, plus le groupe choisi vote comme lui (0 % au centre, 100 % au bord). Sur son propre axe, un groupe est à 100 %.",
        theme: "proximite",
        displayType: "radar",
        variant: "parliament-group",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const TABLES = {
    "table-proximite-paires": {
        columns: [
            { id: "rank", header: "N°", align: "center", cell: (r: GroupeProximitePaireTableRow) => r.rank, width: 48 },
            { id: "groupe-a", header: "Groupe", align: "left", cell: (r: GroupeProximitePaireTableRow) => <GroupCell code={r.groupeACode} label={r.groupeALabel} /> },
            { id: "groupe-b", header: "Groupe", align: "left", cell: (r: GroupeProximitePaireTableRow) => <GroupCell code={r.groupeBCode} label={r.groupeBLabel} /> },
            { id: "taux", header: "Votes identiques", align: "center", cell: (r: GroupeProximitePaireTableRow) => `${r.tauxProximite}%` },
            { id: "communs", header: "Scrutins comparés", align: "center", cell: (r: GroupeProximitePaireTableRow) => r.nbScrutinsCommuns },
        ],
        getRowKey: (r: GroupeProximitePaireTableRow) => `${r.groupeACode}-${r.groupeBCode}`,
        // ~10 groupes → ~45 paires : pagination plutôt qu'un mur de lignes.
        pagination: { pageSize: 15 },
        filter: {
            sortOptions: [
                { id: "plus-proches", label: "Plus proches d'abord", field: "tauxProximite", direction: "desc" },
                { id: "plus-eloignes", label: "Plus éloignés d'abord", field: "tauxProximite", direction: "asc" },
            ],
            filterFields: [{ field: "groupes", label: "Groupe", type: "select" }],
            selectOptionsFromRows: { groupes: groupeOptionsFromPaires },
            applyMode: "auto",
        },
    } satisfies RegistryEntry<TableConfig<GroupeProximitePaireTableRow>>,
} satisfies Record<string, RegistryEntry<TableConfig<never>>>;

const card = makeRegistryHelper(CARDS, "CardConfig");
const chart = makeRegistryHelper(CHARTS, "ChartConfig");
const table = makeRegistryHelper(TABLES, "TableConfig");

function toGroupCardData(code: string, label: string, cards: GroupeCardDTO[], caption: string): GroupCardData {
    const found = cards.find((c) => c.groupeCode === code);
    return {
        code,
        libelle: found?.groupeLabel ?? label,
        nbMembers: found?.groupeCountMembers,
        president: found?.groupePresidentFullName,
        sexPresidentType: found?.groupeQualitySexLabel,
        image: found?.groupeImg,
        href: found?.groupeHref ?? `/groupes/${code}`,
        caption,
    };
}

/** Les deux groupes d'une paire, côte à côte, avec la même légende — un seul `group-card-pair` par paire. */
function toPaireCards(paire: GroupeProximitePaireDTO | null, cards: GroupeCardDTO[], caption: string): { data: { cards: GroupCardData[] } } {
    if (!paire) return { data: { cards: [] } };
    return {
        data: {
            cards: [
                toGroupCardData(paire.groupeACode, paire.groupeALabel, cards, caption),
                toGroupCardData(paire.groupeBCode, paire.groupeBLabel, cards, caption),
            ],
        },
    };
}

/** Comparaison par codes, pas par référence : `plusProches`/`plusEloignes` arrivent du JSON comme deux objets distincts même quand c'est la même paire (une seule paire en base). */
function isSamePaire(a: GroupeProximitePaireDTO | null, b: GroupeProximitePaireDTO | null): boolean {
    return !!a && !!b && a.groupeACode === b.groupeACode && a.groupeBCode === b.groupeBCode;
}

/**
 * Radar de proximité : un axe par groupe, une série par groupe (sa proximité
 * avec chacun des autres, 100 % sur son propre axe ; 0 si la paire n'a aucun
 * scrutin comparable).
 *
 * Ordre des axes : sans ordre politique de référence, on enchaîne les
 * groupes de proche en proche — on part du groupe le plus isolé (proximité
 * moyenne la plus basse), puis on prend chaque fois le groupe le plus proche
 * du dernier placé. Des voisins sur le cercle votent donc souvent pareil, et
 * le polygone d'un groupe garde une forme lisible (un « côté » du radar)
 * plutôt qu'une étoile en dents de scie.
 */
export function buildProximiteRadar(paires: GroupeProximitePaireDTO[]): { axes: string[]; series: RadarSeriesLib[] } {
    const taux = new Map<string, number>();
    const codes = new Set<string>();
    for (const p of paires) {
        codes.add(p.groupeACode);
        codes.add(p.groupeBCode);
        taux.set(`${p.groupeACode}|${p.groupeBCode}`, p.tauxProximite);
        taux.set(`${p.groupeBCode}|${p.groupeACode}`, p.tauxProximite);
    }
    const proximite = (a: string, b: string) => (a === b ? 100 : taux.get(`${a}|${b}`) ?? 0);

    const restants = [...codes].sort((a, b) => a.localeCompare(b));
    const moyenne = (code: string) =>
        restants.filter((c) => c !== code).reduce((s, c) => s + proximite(code, c), 0) / Math.max(1, restants.length - 1);

    const axes: string[] = [];
    while (restants.length > 0) {
        const dernier = axes[axes.length - 1];
        // Sans axe précédent, le groupe le moins proche des autres en moyenne ; sinon le plus proche du précédent.
        const score = (code: string) => (dernier === undefined ? -moyenne(code) : proximite(dernier, code));
        const meilleur = maxBy(restants, score);
        if (meilleur === undefined) break;
        axes.push(meilleur);
        restants.splice(restants.indexOf(meilleur), 1);
    }

    return {
        axes,
        series: axes.map((code) => ({ id: code, label: code, data: axes.map((axe) => proximite(code, axe)) })),
    };
}

function buildPairesRecit(dto: ProximiteRecitData | undefined): ParagraphItem[] {
    if (!dto || dto.paires.length === 0) {
        return [{ type: "text", content: "Données indisponibles pour l'instant." }];
    }

    const items: ParagraphItem[] = [
        {
            type: "text",
            content: `Données pour la ${dto.legislature}ᵉ législature — pour chaque paire de groupes, on compare la position majoritaire de chacun (pour, contre ou abstention) sur les scrutins où les deux se sont exprimés, et on mesure la part de ces scrutins où elles sont identiques.`,
        },
    ];

    if (dto.plusProches) {
        items.push({
            type: "highlight",
            content: `${dto.plusProches.groupeALabel} et ${dto.plusProches.groupeBLabel} sont les deux groupes qui votent le plus souvent dans le même sens : ${dto.plusProches.tauxProximite}% de positions identiques.`,
        });
    }
    if (dto.plusEloignes && !isSamePaire(dto.plusEloignes, dto.plusProches)) {
        items.push({
            type: "text",
            content: `À l'opposé, ${dto.plusEloignes.groupeALabel} et ${dto.plusEloignes.groupeBLabel} ne se retrouvent que sur ${dto.plusEloignes.tauxProximite}% des scrutins comparés.`,
        });
    }

    return items;
}

export const PROXIMITE_ENTRE_GROUPES_PAIRES_SECTION = defineSection({
    id: "proximite-entre-groupes-paires",
    label: "Proximité entre groupes",
    icon: Network,
    description: "Pour chaque paire de groupes : la part des scrutins où leurs positions majoritaires " +
        "(pour, contre ou abstention) sont identiques, sur toute la législature. Un groupe renommé en cours de " +
        "législature compte comme un seul groupe (ex : UDR puis UDDPLR, SOC-NUPES puis SOC).",
    cols: 4,
    lazy: false,
    fetch: async ({ legislature: leg }: ThemeParams) => {
        const { proximite, cards } = await fetchProximite(leg);

        const tableRows: GroupeProximitePaireTableRow[] = proximite.paires.map((p, i) => ({
            ...p,
            rank: i + 1,
            groupes: [p.groupeACode, p.groupeBCode],
        }));

        const radarData = buildProximiteRadar(proximite.paires);
        const radar: RadarData = {
            ...radarData,
            valueSuffix: "%",
            defaultSelected: proximite.plusProches ? [proximite.plusProches.groupeACode] : [],
            // Pas de limite : tous les groupes peuvent être superposés.
            maxSelected: radarData.series.length,
            selectLabel: "Groupe(s) affiché(s) — cliquez pour en ajouter ou en retirer",
            height: 460,
            coloredAxes: true,
        };

        return {
            "proximite-paires-recit": { legislature: leg, ...proximite },
            "chart-proximite-radar": radar,
            "table-proximite-paires": tableRows,
            "card-groupes-proximite-plus-proches": toPaireCards(proximite.plusProches, cards, "Les plus proches"),
            "card-groupes-proximite-plus-eloignes": toPaireCards(
                isSamePaire(proximite.plusEloignes, proximite.plusProches) ? null : proximite.plusEloignes,
                cards,
                "Les plus éloignés"
            ),
        };
    },
    blocks: [
        { type: "card", colSpan: 2, config: card("card-groupes-proximite-plus-proches") },
        { type: "card", colSpan: 2, config: card("card-groupes-proximite-plus-eloignes") },
        {
            type: "paragraph",
            colSpan: 4,
            dataId: "proximite-paires-recit",
            render: buildPairesRecit,
        },
        { type: "chart", colSpan: 4, config: chart("chart-proximite-radar") },
        {
            type: "table",
            colSpan: 4,
            ...table("table-proximite-paires"),
            title: "Toutes les paires de groupes, de la plus proche à la plus éloignée",
            export: {
                filenameBase: "proximite-entre-groupes",
                csvColumns: [
                    { header: "N°", value: (r) => r.rank },
                    { header: "Groupe A", value: (r) => r.groupeALabel },
                    { header: "Groupe B", value: (r) => r.groupeBLabel },
                    { header: "Votes identiques", value: (r) => `${r.tauxProximite}%` },
                    { header: "Scrutins comparés", value: (r) => r.nbScrutinsCommuns },
                ],
            },
        },
    ],
});
