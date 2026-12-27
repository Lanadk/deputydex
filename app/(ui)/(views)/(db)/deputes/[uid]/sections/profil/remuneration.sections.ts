import { Wallet } from "lucide-react";
import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { remunerationGateway } from "@/app/(ui)/gateways/remuneration/remuneration.gateway";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import {
    avertissementRemuneration,
    compositionMensuelle,
    euros,
    explicationRetenues,
    sessionExemple,
} from "@/app/(ui)/_shared/statistics/remuneration/remuneration-section.helpers";
import { F_REMUNERATION_BRUT, F_REMUNERATION_RETENUE } from "@/app/(ui)/_shared/statistics/remuneration/remuneration-formules";
import { formatNombreFr } from "@/app/_shared/utils/number";
import { DeputeRemunerationSessionDTO } from "@/app/domains/remuneration/dto/remuneration.dto";
import { palierRetenueLabel } from "@/app/domains/remuneration/remuneration-rules";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, CardConfig, ChartConfig, TableConfig } from "@/app/(ui)/section-engine";
import type { DeputeParams } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/depute-params.types";

const CARDS = {
    "kpi-remuneration-mensuel": { displayType: "kpi-card" },
    "kpi-remuneration-annuel": { displayType: "kpi-card" },
    "kpi-remuneration-moyen": { displayType: "kpi-card" },
    "kpi-remuneration-cumul": { displayType: "kpi-card" },
    "kpi-remuneration-fonctions": { displayType: "kpi-card" },
    "kpi-remuneration-retenue": { displayType: "kpi-card" },
    "kpi-remuneration-retenues-cumul": { displayType: "kpi-card" },
    "kpi-remuneration-sessions": { displayType: "kpi-card" },
    "kpi-remuneration-composition": { displayType: "kpi-bar-card" },
} satisfies Record<string, RegistryEntry<CardConfig>>;

const CHARTS = {
    "chart-remuneration-mois": {
        title: `${TITRES_GRAPHIQUES["remuneration-par-mois"]} (en €)`,
        subtitle: "Un mois partiel de mandat est proratisé",
        theme: "remuneration",
        displayType: "bar",
    },
    "chart-remuneration-comparaison": {
        title: "Brut mensuel moyen, comparé (en €)",
        subtitle: "Moyennes sur la législature affichée",
        theme: "remuneration",
        displayType: "bar",
    },
} satisfies Record<string, RegistryEntry<ChartConfig>>;

const TABLES = {
    "depute-remuneration-sessions-table": {
        title: "Votes solennels et retenues, session par session",
        subtitle: "Session du 1er octobre au 30 septembre ; la session en cours est provisoire",
        columns: [
            {
                id: "session",
                header: "Session",
                align: "left",
                cell: (r: DeputeRemunerationSessionDTO) => (r.enCours ? `${r.session} (en cours)` : r.session),
            },
            {
                id: "scrutins",
                header: "Votes solennels",
                align: "center",
                cell: (r: DeputeRemunerationSessionDTO) => r.scrutinsSolennels - r.nonVotesStatutaires,
            },
            {
                id: "participations",
                header: "Participations",
                align: "center",
                cell: (r: DeputeRemunerationSessionDTO) => r.participations,
            },
            {
                id: "taux",
                header: "Taux",
                align: "center",
                cell: (r: DeputeRemunerationSessionDTO) => (r.tauxParticipation != null ? `${formatNombreFr(r.tauxParticipation, { max: 1 })} %` : "—"),
            },
            {
                id: "palier",
                header: "Retenue",
                align: "center",
                cell: (r: DeputeRemunerationSessionDTO) => palierRetenueLabel(r.palier),
            },
            {
                id: "montant",
                header: "Montant retenu",
                align: "center",
                cell: (r: DeputeRemunerationSessionDTO) => (r.retenue > 0 ? euros(r.retenue) : "—"),
            },
        ],
        getRowKey: (r: DeputeRemunerationSessionDTO) => r.session,
    } satisfies RegistryEntry<TableConfig<DeputeRemunerationSessionDTO>>,
};

const card = makeRegistryHelper(CARDS, "CardConfig");
const chart = makeRegistryHelper(CHARTS, "ChartConfig");
const table = makeRegistryHelper(TABLES, "TableConfig");

export const DEPUTE_REMUNERATION_SECTION = defineSection({
    id: "remuneration",
    label: "Rémunération estimée",
    icon: Wallet,
    description: "Ce qu'il touche en brut, par mois et par an, ses indemnités de fonction et les retenues pour absence aux votes solennels",
    cols: 4,
    mobileCols: 2,
    lazy: true,
    fetch: async ({ uid, legislature: leg }: DeputeParams) => {
        const [remuneration, groupes, assemblee, identite] = await Promise.all([
            remunerationGateway.getDeputeRemuneration(uid, leg),
            // Comparaisons : un complément, la section s'affiche sans elles.
            remunerationGateway.getGroupesRemuneration(leg).catch(() => []),
            remunerationGateway.getAssembleeRemuneration(leg).catch(() => null),
            deputesGateway.getDeputeIdentity(uid, leg).catch(() => null),
        ]);
        const kpi = (label: string, value: string | number) => ({ data: { label, value } });
        const groupe = groupes.find((g) => g.groupeCode === identite?.groupeCode) ?? null;
        const { mensuel, cumul } = remuneration;

        return {
            "remuneration-avertissement": { legislature: leg },
            "kpi-remuneration-mensuel": kpi(remuneration.enMandat ? "brut par mois, aujourd'hui" : "brut par mois, en fin de mandat", euros(mensuel.brut, { centimes: true })),
            "kpi-remuneration-annuel": kpi("brut par an, à ce rythme", euros(remuneration.brutAnnuel)),
            "kpi-remuneration-moyen": kpi(`brut mensuel moyen · ${leg}ᵉ législature`, euros(remuneration.brutMensuelMoyen)),
            "kpi-remuneration-cumul": kpi(`brut cumulé · ${formatNombreFr(remuneration.moisMandat, { max: 1 })} mois de mandat`, euros(cumul.brut)),
            "kpi-remuneration-fonctions": kpi(
                remuneration.fonctionsActuelles.length > 0 ? `indemnité de fonction · ${remuneration.fonctionsActuelles.join(", ")}` : "indemnité de fonction · aucune",
                euros(mensuel.indemnitesSpeciales)
            ),
            "kpi-remuneration-retenue": kpi("retenue par mois, dernière session", mensuel.retenue > 0 ? `− ${euros(mensuel.retenue)}` : "0 €"),
            "kpi-remuneration-retenues-cumul": kpi("retenues cumulées", cumul.retenues > 0 ? `− ${euros(cumul.retenues)}` : "0 €"),
            "kpi-remuneration-sessions": kpi("sessions avec retenue", `${remuneration.sessionsAvecRetenue} sur ${remuneration.sessions.filter((s) => s.scrutinsSolennels > 0).length}`),
            "kpi-remuneration-composition": { data: compositionMensuelle(mensuel) },
            "chart-remuneration-mois": { data: remuneration.mois.map((m) => ({ label: m.mois, value: m.brut })) },
            "chart-remuneration-comparaison": {
                data: [
                    { label: "Ce député", value: remuneration.brutMensuelMoyen },
                    ...(groupe ? [{ label: `Groupe ${groupe.groupeCode}`, value: groupe.brutMensuelMoyen }] : []),
                    ...(assemblee ? [{ label: "Assemblée", value: assemblee.brutMensuelMoyen }] : []),
                ],
            },
            "remuneration-seuils": {
                indemniteFonction: mensuel.indemniteFonction,
                exemple: sessionExemple(remuneration.sessions, (s) => s.scrutinsSolennels - s.nonVotesStatutaires),
            },
            "depute-remuneration-sessions-table": remuneration.sessions.filter((s) => s.scrutinsSolennels > 0),
        };
    },
    blocks: [
        { type: "paragraph", colSpan: 4, dataId: "remuneration-avertissement", render: (data) => avertissementRemuneration(data?.legislature) },
        { type: "card", colSpan: 1, config: card("kpi-remuneration-mensuel") },
        { type: "card", colSpan: 1, config: card("kpi-remuneration-annuel") },
        { type: "card", colSpan: 1, config: card("kpi-remuneration-moyen") },
        { type: "card", colSpan: 1, config: card("kpi-remuneration-cumul") },
        { type: "card", colSpan: 1, config: card("kpi-remuneration-fonctions") },
        { type: "card", colSpan: 1, config: card("kpi-remuneration-retenue") },
        { type: "card", colSpan: 1, config: card("kpi-remuneration-retenues-cumul") },
        { type: "card", colSpan: 1, config: card("kpi-remuneration-sessions") },
        { type: "formulas", colSpan: 4, formulas: [F_REMUNERATION_BRUT, F_REMUNERATION_RETENUE] },
        { type: "card", colSpan: 2, config: card("kpi-remuneration-composition") },
        { type: "chart", colSpan: 2, config: chart("chart-remuneration-comparaison") },
        { type: "chart", colSpan: 4, config: chart("chart-remuneration-mois"), comprendre: "remuneration-par-mois" },
        {
            type: "paragraph",
            colSpan: 4,
            dataId: "remuneration-seuils",
            render: (data) => explicationRetenues(data),
        },
        {
            type: "table",
            colSpan: 4,
            ...table("depute-remuneration-sessions-table"),
        },
    ],
});
