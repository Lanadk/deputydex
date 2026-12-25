import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { Gauge } from "lucide-react";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import {
    avertissementPresence,
    comparaison,
    lireStat,
    pct,
    valeursComposantes,
    valeursGroupe,
} from "@/app/(ui)/_shared/statistics/presence/presence-section.helpers";
import {
    F_DEPUTE_COMMISSION,
    F_DEPUTE_SCRUTINS,
    F_DEPUTE_SEANCE,
    F_DEPUTE_TAUX,
} from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/presence.formules";
import { statDepute } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/activite/stat-depute";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, CardConfig, ChartConfig } from "@/app/(ui)/section-engine";
import type { DeputeParams } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/depute-params.types";

const CARDS = {
    "kpi-presence-taux": { displayType: "kpi-card" },
    "kpi-presence-seance": { displayType: "kpi-card" },
    "kpi-presence-commission": { displayType: "kpi-card" },
    "kpi-presence-scrutins": { displayType: "kpi-card" },
} satisfies Record<string, RegistryEntry<CardConfig>>;

const CHARTS = {
    "chart-presence-comparaison": {
        title: `${TITRES_GRAPHIQUES["presence-comparaison"]} (en %)`,
        subtitle: "Taux de présence et ses composantes, sur la législature affichée",
        theme: "presence",
        displayType: "bar-multi",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const card = makeRegistryHelper(CARDS, "CardConfig");
const chart = makeRegistryHelper(CHARTS, "ChartConfig");

export const DEPUTE_PRESENCE_SYNTHESE_SECTION = defineSection({
    id: "presence-synthese",
    label: "Présence : synthèse",
    icon: Gauge,
    description: "En séance, en commission et aux scrutins sur cette législature, comparé à son groupe et à l'ensemble des députés",
    cols: 4,
    mobileCols: 2,
    lazy: true,
    fetch: async ({ uid, legislature: leg }: DeputeParams) => {
        const legislatureSeule = { filters: { legislature: leg } };

        const [composantes, assemblee, groupesComposantes, groupesTaux, identite] = await Promise.all([
            lireStat(statisticsGateway.fetchStat("acteurs", "presence-composantes", statDepute(uid, leg))),
            lireStat(statisticsGateway.fetchStat("acteurs", "presence-moyenne", legislatureSeule)),
            lireStat(statisticsGateway.fetchStat("groupes", "presence-composantes", legislatureSeule)),
            lireStat(statisticsGateway.fetchStat("groupes", "presence", legislatureSeule)),
            deputesGateway.getDeputeIdentity(uid, leg).catch(() => null),
        ]);

        const valeurs = valeursComposantes(composantes);
        const groupeCode = identite?.groupeCode ?? null;

        return {
            "presence-avertissement": { note: composantes?.note },
            "kpi-presence-taux": { data: { label: "taux de présence", value: pct(valeurs.get("Présence (tous jours attendus)")) } },
            "kpi-presence-seance": { data: { label: "présence en séance", value: pct(valeurs.get("En séance")) } },
            "kpi-presence-commission": { data: { label: "présence en commission", value: pct(valeurs.get("En commission")) } },
            "kpi-presence-scrutins": { data: { label: "participation aux scrutins (votes personnels)", value: pct(valeurs.get("Participation aux scrutins")) } },
            "chart-presence-comparaison": comparaison([
                { nom: "Ce député", valeurs },
                { nom: groupeCode ? `Groupe ${groupeCode}` : "Son groupe", valeurs: valeursGroupe(groupesComposantes, groupesTaux, groupeCode) },
                { nom: "Assemblée", valeurs: valeursComposantes(assemblee) },
            ]),
        };
    },
    blocks: [
        {
            type: "paragraph",
            colSpan: 4,
            dataId: "presence-avertissement",
            render: (data) => avertissementPresence(data?.note),
        },
        { type: "card", colSpan: 1, config: card("kpi-presence-taux") },
        { type: "card", colSpan: 1, config: card("kpi-presence-seance") },
        { type: "card", colSpan: 1, config: card("kpi-presence-commission") },
        { type: "card", colSpan: 1, config: card("kpi-presence-scrutins") },
        // Rangée de 4 KPI : un seul accordéon sur toute la largeur.
        { type: "formulas", colSpan: 4, formulas: [F_DEPUTE_TAUX, F_DEPUTE_SEANCE, F_DEPUTE_COMMISSION, F_DEPUTE_SCRUTINS] },
        { type: "chart", colSpan: 4, config: chart("chart-presence-comparaison"), comprendre: "presence-comparaison" },
    ],
});
