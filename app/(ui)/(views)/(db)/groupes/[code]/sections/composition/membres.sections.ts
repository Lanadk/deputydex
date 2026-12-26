import { REGLE_AGE } from "@/app/_shared/statistics/regle-age";
import {MdOutlineGroups2} from "react-icons/md";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, TableConfig } from "@/app/(ui)/section-engine";
import {groupesGateway} from "@/app/(ui)/gateways/groupes/groupes.gateway";
import {GROUPE_MEMBERS_SORT_OPTIONS} from "@/app/domains/groupes/filters/groupe-members.filters";
import {GroupeMembersDTO} from "@/app/domains/groupes/dto/groupe-members.dto";
import type {GroupeParams} from "@/app/(ui)/(views)/(db)/groupes/[code]/sections/groupe-params.types";

const TABLES = {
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

const table = makeRegistryHelper(TABLES, "TableConfig");

export const GROUPE_MEMBRES_SECTION = defineSection({
    id: 'groupe-members',
    label: 'Membres du groupe',
    icon: MdOutlineGroups2,
    description: 'Parcourer la liste de tous les membres du groupe parlementaire. ' + REGLE_AGE,
    cols: 4,
    lazy: true,
    fetch: async ({code, legislature}: GroupeParams) => {
        const members = await groupesGateway.getGroupeMembers(code, legislature);
        return { 'groupe-members-table': members };
    },
    blocks: [
        {
            type: "table",
            colSpan: 4,
            ...table("groupe-members-table"),
            title: "Membres du groupe",
            subtitle: "Cliquer sur un député pour voir sa fiche",
            filter: {
                sortOptions: GROUPE_MEMBERS_SORT_OPTIONS,
                filterFields: undefined,
                applyMode: "auto",
            },
            export: undefined,
        }
    ],
});
