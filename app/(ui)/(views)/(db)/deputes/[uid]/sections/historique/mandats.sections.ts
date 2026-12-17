import { BookOpen } from "lucide-react";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { DeputeMandatDTO } from "@/app/domains/deputes/dto/depute-mandat.dto";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, TableConfig } from "@/app/(ui)/section-engine";
import type { DeputeParams } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/depute-params.types";
const TYPE_ORGANE_LABELS: Record<string, string> = {
    ASSEMBLEE: "Assemblée nationale",
    API: "Assemblée parlementaire internationale",
    BUREAU: "Bureau de l'Assemblée nationale",
    CJR: "Cour de justice de la République",
    CMP: "Commission mixte paritaire",
    CNPE: "Commission d'enquête",
    CNPS: "Commission spéciale",
    COMNL: "Commission spéciale",
    COMPER: "Commission permanente",
    COMSENAT: "Commission (Sénat)",
    COMSPSENAT: "Commission spéciale (Sénat)",
    CONFPT: "Conférence des présidents",
    DELEG: "Délégation",
    DELEGBUREAU: "Délégation du Bureau",
    DELEGSENAT: "Délégation (Sénat)",
    GA: "Groupe d'amitié",
    GE: "Groupe d'études",
    GEVI: "Groupe d'études à vocation internationale",
    GOUVERNEMENT: "Gouvernement",
    GP: "Groupe politique",
    GROUPESENAT: "Groupe (Sénat)",
    MINISTERE: "Ministère",
    MISINFO: "Mission d'information",
    MISINFOCOM: "Mission d'information commune",
    MISINFOPRE: "Mission d'information de la Conférence des présidents",
    OFFPAR: "Office parlementaire",
    ORGEXTPARL: "Organisme extra-parlementaire",
    PARPOL: "Parti politique",
    PRESREP: "Présidence de la République",
    SENAT: "Sénat",
};

function typeOrganeLabel(typeOrgane: string): string {
    return TYPE_ORGANE_LABELS[typeOrgane] ?? typeOrgane;
}

function formatDuree(dateDebutISO: string, dateFinISO: string | null): string {
    const start = new Date(dateDebutISO);
    const end = dateFinISO ? new Date(dateFinISO) : new Date();

    let months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
    if (end.getDate() < start.getDate()) months -= 1;
    months = Math.max(0, months);

    if (months < 1) {
        const days = Math.max(0, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
        return `${days} jour(s)`;
    }
    if (months < 12) {
        return `${months} mois`;
    }
    return `${Math.floor(months / 12)} an(s)`;
}

const TABLES = {
    "depute-mandats-table": {
        title: "Historique des mandats",
        subtitle: "Tous les mandats exercés par ce député",
        columns: [
            {
                id: "type",
                header: "Type",
                align: "center",
                cell: (r: DeputeMandatDTO) => typeOrganeLabel(r.typeOrgane),
            },
            {
                id: "qualite",
                header: "Qualité",
                align: "center",
                cell: (r: DeputeMandatDTO) => r.libQualite,
            },
            {
                id: "debut",
                header: "Début",
                align: "center",
                cell: (r: DeputeMandatDTO) => new Date(r.dateDebut).toLocaleDateString("fr-FR"),
            },
            {
                id: "fin",
                header: "Fin",
                align: "center",
                cell: (r: DeputeMandatDTO) => r.dateFin ? new Date(r.dateFin).toLocaleDateString("fr-FR") : "En cours",
            },
            {
                id: "duree",
                header: "Durée",
                align: "center",
                cell: (r: DeputeMandatDTO) => formatDuree(r.dateDebut, r.dateFin),
            },
        ],
        getRowKey: (r: DeputeMandatDTO) => r.uid,
        pagination: { pageSize: 10 },
    } satisfies RegistryEntry<TableConfig<DeputeMandatDTO>>,
};

const table = makeRegistryHelper(TABLES, "TableConfig");

export const DEPUTE_MANDATS_SECTION = defineSection({
    id: "mandats",
    label: "Historique des mandats",
    icon: BookOpen,
    description: "Tous les mandats exercés par ce député au fil de sa carrière politique",
    cols: 4,
    lazy: true,
    fetch: async ({ uid }: DeputeParams) => {
        const mandats = await deputesGateway.getDeputeMandats(uid);
        return { "depute-mandats-table": mandats };
    },
    blocks: [
        {
            type: "table",
            colSpan: 4,
            ...table("depute-mandats-table"),
        },
    ],
});
