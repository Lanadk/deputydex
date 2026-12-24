import { compareGroupesGaucheDroite } from "@/app/domains/groupes/constants/groupe-ordre-hemicycle.constants";
import { IssuesAmendementsDTO } from "@/app/domains/amendements/dto/amendements.dto";

/** Options d'un filtre « Groupe » : les groupes présents, de gauche à droite. */
export const optionsGroupes = (codes: (string | null)[]) =>
    Array.from(new Set(codes.filter((c): c is string => !!c)))
        .sort(compareGroupesGaucheDroite)
        .map((c) => ({ value: c, label: c }));

export const nombre = (n: number) => n.toLocaleString("fr-FR");
export const pourcent = (n: number) => `${n.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %`;

/** Colonnes des volumes, communes aux tableaux des amendements. */
export function colonnesIssues<T extends IssuesAmendementsDTO>() {
    return [
        { id: "deposes", header: "Déposés", align: "center" as const, cell: (r: T) => nombre(r.deposes) },
        { id: "adoptes", header: "Adoptés", align: "center" as const, cell: (r: T) => nombre(r.adoptes) },
        { id: "rejetes", header: "Rejetés", align: "center" as const, cell: (r: T) => nombre(r.rejetes) },
        { id: "irrecevables", header: "Irrecevables", align: "center" as const, cell: (r: T) => nombre(r.irrecevables) },
        { id: "taux", header: "Taux d'adoption", align: "center" as const, cell: (r: T) => pourcent(r.tauxAdoption) },
    ];
}

export const TRIS_ISSUES = [
    { id: "deposes", label: "En déposent le plus", field: "deposes", direction: "desc" as const },
    { id: "adoptes", label: "En font adopter le plus", field: "adoptes", direction: "desc" as const },
    { id: "taux", label: "Meilleur taux", field: "tauxAdoption", direction: "desc" as const },
];

export function csvIssues<T extends IssuesAmendementsDTO>() {
    return [
        { header: "Déposés", value: (r: T) => r.deposes },
        { header: "Adoptés", value: (r: T) => r.adoptes },
        { header: "Rejetés", value: (r: T) => r.rejetes },
        { header: "Tombés", value: (r: T) => r.tombes },
        { header: "Non soutenus", value: (r: T) => r.nonSoutenus },
        { header: "Retirés", value: (r: T) => r.retires },
        { header: "Irrecevables", value: (r: T) => r.irrecevables },
        { header: "En cours", value: (r: T) => r.enCours },
        { header: "Taux d'adoption (%)", value: (r: T) => r.tauxAdoption },
    ];
}
