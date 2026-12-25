import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { Vote } from "lucide-react";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { toMultiSeriesDataset } from "@/app/(ui)/_shared/statistics/data/multi-series-dataset";
import {
    lireStat,
    pct,
    pointsOf,
    sansPrefixe,
    seriesOf,
    valeursComposantes,
} from "@/app/(ui)/_shared/statistics/presence/presence-section.helpers";
import { F_DEPUTE_SCRUTINS } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/presence.formules";
import { statDepute } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/stat-depute";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, CardConfig, ChartConfig } from "@/app/(ui)/section-engine";
import type { DeputeParams } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/depute-params.types";

const KPI = { displayType: "kpi-card" } as const;
const CARDS = {
    "kpi-participation-taux": KPI,
    "kpi-participation-personnels": KPI,
    "kpi-participation-delegation": KPI,
    "kpi-participation-scrutins": KPI,
} satisfies Record<string, RegistryEntry<CardConfig>>;

const CHARTS = {
    "chart-participation-evolution": {
        title: `${TITRES_GRAPHIQUES["participation-par-mois"]} (en %)`,
        subtitle: "Votes en personne, comparés à son groupe et à l'Assemblée",
        theme: "presence",
        displayType: "line-multi",
    },
    "chart-participation-votes": {
        title: TITRES_GRAPHIQUES["votes-par-mois"],
        subtitle: "En personne ou par délégation",
        theme: "presence",
        displayType: "stacked-bar",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const card = makeRegistryHelper(CARDS, "CardConfig");
const chart = makeRegistryHelper(CHARTS, "ChartConfig");

export const DEPUTE_PARTICIPATION_SECTION = defineSection({
    id: "participation-scrutins",
    label: "Participation aux scrutins",
    icon: Vote,
    description: "Les scrutins publics auxquels il a voté en personne sur cette législature, et leur évolution mois par mois",
    cols: 4,
    mobileCols: 2,
    lazy: true,
    fetch: async ({ uid, legislature }: DeputeParams) => {
        const [composantes, volumes, evolution, votes, assemblee, identite] = await Promise.all([
            lireStat(statisticsGateway.fetchStat("acteurs", "presence-composantes", statDepute(uid, legislature))),
            lireStat(statisticsGateway.fetchStat("acteurs", "presence-scrutins-volumes", statDepute(uid, legislature))),
            lireStat(statisticsGateway.fetchStat("acteurs", "presence-scrutins-evolution", statDepute(uid, legislature))),
            lireStat(statisticsGateway.fetchStat("acteurs", "presence-scrutins-votes-mensuels", statDepute(uid, legislature))),
            lireStat(statisticsGateway.fetchStat("acteurs", "presence-moyenne-scrutins-evolution", { filters: { legislature } })),
            deputesGateway.getDeputeIdentity(uid, legislature).catch(() => null),
        ]);
        const groupeCode = identite?.groupeCode ?? null;
        const groupe = groupeCode
            ? await lireStat(statisticsGateway.fetchStat("groupes", "presence-scrutins-evolution", statDepute(groupeCode, legislature)))
            : null;

        const volume = new Map((seriesOf(volumes)[0]?.items ?? []).map((i) => [sansPrefixe(i.label), i.value]));
        const nombre = (cle: string) => volume.get(cle) ?? "—";

        // Les mois sont ceux du député : le groupe et l'Assemblée couvrent aussi des mois hors de son mandat.
        const mois = pointsOf(evolution);
        const comparaison = [
            { nom: "Ce député", points: mois },
            { nom: `Groupe ${groupeCode}`, points: pointsOf(groupe) },
            { nom: "Assemblée", points: pointsOf(assemblee) },
        ].filter((s) => s.points.length > 0);
        const libelles = new Set(mois.map((p) => p.label));

        return {
            "kpi-participation-taux": { data: { label: "participation aux scrutins (votes en personne)", value: pct(valeursComposantes(composantes).get("Participation aux scrutins")) } },
            "kpi-participation-personnels": { data: { label: "votes en personne", value: nombre("Votes en personne") } },
            "kpi-participation-delegation": { data: { label: "votes par délégation", value: nombre("Votes par délégation") } },
            "kpi-participation-scrutins": { data: { label: "scrutins publics pendant son mandat", value: nombre("Scrutins publics") } },
            "chart-participation-evolution": toMultiSeriesDataset(
                comparaison.map((s) => ({ name: s.nom, items: s.points.filter((p) => libelles.has(p.label)) })),
            ),
            "chart-participation-votes": toMultiSeriesDataset(seriesOf(votes)),
        };
    },
    blocks: [
        { type: "card", colSpan: 1, config: card("kpi-participation-taux") },
        { type: "card", colSpan: 1, config: card("kpi-participation-personnels") },
        { type: "card", colSpan: 1, config: card("kpi-participation-delegation") },
        { type: "card", colSpan: 1, config: card("kpi-participation-scrutins") },
        { type: "formulas", colSpan: 4, formulas: [F_DEPUTE_SCRUTINS] },
        { type: "chart", colSpan: 4, config: chart("chart-participation-evolution"), comprendre: "participation-par-mois" },
        { type: "chart", colSpan: 4, config: chart("chart-participation-votes"), comprendre: "votes-par-mois" },
    ],
});
