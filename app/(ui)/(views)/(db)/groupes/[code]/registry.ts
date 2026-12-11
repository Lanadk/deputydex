import {makeRegistryHelper, RegistryEntry} from "@/app/(ui)/_shared/registry/registry.helper";
import {ActivityCalendarConfig} from "@/app/(ui)/component-library/template/sections/block-section/activity-calendar-config.types";
import {CardConfig} from "@/app/(ui)/component-library/template/sections/block-section/card-config.types";
import {TableConfig} from "@/app/(ui)/component-library/template/sections/block-section/table-config.types";
import {ChartConfig} from "@/app/(ui)/component-library/template/sections/block-section/chart-config.types";
import {GroupeMembersDTO} from "@/app/domains/groupes/dto/groupe-members.dto";

//Calendar registry
const GROUPES_ACTIVITY_CALENDAR = {
    'groupe-activity-calendar': {displayType: 'tooltip-and-href'}
} satisfies Record<string, RegistryEntry<ActivityCalendarConfig>>;

//Table registry
const GROUPE_TABLE_REGISTRY = {
    "groupe-members-table": {
        columns: [
            {
                id: "prenom",
                header: "Prénom",
                align: "center",
                cell: (r: GroupeMembersDTO) => r.deputyFirstName
            },
            {
                id: "nom",
                header: "Nom",
                align: "center",
                cell: (r: GroupeMembersDTO) => r.deputyLastName
            },
            {
                id: "circonscription",
                header: "Circonscription",
                align: "center",
                cell: (r: GroupeMembersDTO) => r.circonscription
            },
            {
                id: "age",
                header: "Âge",
                align: "center",
                cell: (r: GroupeMembersDTO) => r.age
            },
            {
                id: "since",
                header: "Membre depuis",
                align: "center",
                cell: (r: GroupeMembersDTO) => new Date(r.since).toLocaleDateString('fr-FR')
            },
        ],
        getRowKey: (r: GroupeMembersDTO) => `${r.deputyLastName}-${r.deputyFirstName}`,
        pagination: {pageSize: 10},
    },
} satisfies Record<string, RegistryEntry<TableConfig<GroupeMembersDTO>>>;

//Card registry
const GROUPES_KPI_REGISTRY = {
    'kpi-actif-members': {displayType: 'kpi-card'},
    'kpi-age-average': {displayType: 'kpi-card'},
    'kpi-femmes-percent': {displayType: 'kpi-card'},
    'kpi-deputy-seniority': {displayType: 'kpi-card'},
    'kpi-deputy-parity': {displayType: 'kpi-bar-card'},
    'kpi-deputy-location-from-election': {displayType: 'kpi-bar-card'},
    'kpi-deputy-location-from-birth-dep': {displayType: 'kpi-bar-card'},
    'kpi-deputy-location-from-birth-pays': {displayType: 'kpi-bar-card'},
    'kpi-deputy-tranche-age': {displayType: 'kpi-bar-card'},
    'kpi-groupe-vote-cohesion': {displayType: 'kpi-card'},
    'kpi-groupe-nb-scrutins-legislature': {displayType: 'kpi-card'},
    'kpi-groupe-gouvernement-proximity': {displayType: 'kpi-card'},
    'kpi-groupe-average-scrutin-presence-legislature': {displayType: 'kpi-card'},
    'kpi-extreme-plus-age': {displayType: 'kpi-card'},
    'kpi-extreme-plus-jeune': {displayType: 'kpi-card'},
    'kpi-extreme-plus-experimente': {displayType: 'kpi-card'},
    'kpi-extreme-moins-experimente': {displayType: 'kpi-card'},
    'kpi-presence-taux': {displayType: 'kpi-card'},
    'kpi-presence-seance': {displayType: 'kpi-card'},
    'kpi-presence-commission': {displayType: 'kpi-card'},
    'kpi-presence-scrutins': {displayType: 'kpi-card'},
    'kpi-bilan-scrutins-participes': {displayType: 'kpi-card'},
    'kpi-bilan-pour': {displayType: 'kpi-card'},
    'kpi-bilan-contre': {displayType: 'kpi-card'},
    'kpi-bilan-abstention': {displayType: 'kpi-card'},
    'kpi-bilan-exprimes': {displayType: 'kpi-card'},
    'kpi-bilan-non-votant': {displayType: 'kpi-card'},
    'kpi-bilan-absent': {displayType: 'kpi-card'},
    'kpi-bilan-total': {displayType: 'kpi-card'},
} satisfies Record<string, RegistryEntry<CardConfig>>;

//Chart registry
const GROUPE_CHART_REGISTRY = {
    'chart-groupe-professions-familles': {
        title: 'Familles de profession du groupe',
        theme: 'profession famille',
        displayType: 'bar'
    },
    'chart-groupe-professions-categorie': {
        title: 'Categories de profession du groupe',
        theme: 'profession categorie',
        displayType: 'bar'
    },
    'chart-deputy-parity': {
        title: 'Parité au sein du groupe parlementaire',
        theme: 'parity',
        displayType: 'donut'
    },
    'chart-evolution-cohesion-legislature': {
        title: 'Part des votes alignés sur le groupe, mois par mois (en %)',
        theme: 'cohesion',
        displayType: 'line'
    },
    'chart-presence-comparaison': {
        title: "Comparé à l'Assemblée (en %)",
        subtitle: 'Taux de présence et ses composantes, sur la législature affichée',
        theme: 'presence',
        displayType: 'bar-multi',
    },
    'chart-presence-evolution': {
        title: 'Taux de présence, mois par mois (en %)',
        theme: 'presence',
        displayType: 'line',
    },
    'chart-presence-annee-parlementaire': {
        title: 'Jours de présence par mois, par année parlementaire',
        subtitle: 'Moyenne par membre, du 1er octobre au 30 septembre',
        theme: 'presence',
        displayType: 'bar',
    },
    'chart-bilan-votes-groupe': {
        title: 'Bilan des votes du groupe (en nombre)',
        subtitle: 'Toutes les positions de ses membres sur la législature',
        theme: 'vote-positions',
        displayType: 'bar',
    },
    'chart-evolution-participation-legislature': {
        title: 'Evolution de la participation durant la législature',
        theme: 'participation',
        displayType: 'line'
    }
} satisfies Record<string, RegistryEntry<ChartConfig>>;

//Registry helpers
export const card = makeRegistryHelper(GROUPES_KPI_REGISTRY, "CardConfig");
export const activityCalendar = makeRegistryHelper(GROUPES_ACTIVITY_CALENDAR, "ActivityCalendarConfig");
export const table = makeRegistryHelper(GROUPE_TABLE_REGISTRY, "TableConfig");
export const chart = makeRegistryHelper(GROUPE_CHART_REGISTRY, "ChartConfig");
