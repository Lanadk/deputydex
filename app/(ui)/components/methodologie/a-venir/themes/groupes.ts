import {
    GROUPE,
    GROUPES,
    type ListeDuTheme,
} from "@/app/(ui)/components/methodologie/a-venir/commun";

export const LISTE_GROUPES: ListeDuTheme = {
    [GROUPE]: [
        ["Cohésion du groupe sur la législature", "groupe:kpi-groupe-vote-cohesion"],
    ],
    [GROUPES]: [
        ["Classement des groupes par cohésion", "stats:table-cohesion-groupes", "stats:card-groupes-cohesion-extremes", "groupes.cohesion-legislature"],
        ["Indice de cohésion de Hix", "groupes.cohesion-hix-legislature"],
        ["Proximité avec le Gouvernement", "stats:table-proximite-gouvernement", "groupe:kpi-groupe-gouvernement-proximity"],
    ],
};
