import {
    AmendementsDeputeDTO,
    AmendementsTotalDTO,
    CosignatureDTO,
    IssuesAmendementsDTO,
} from "@/app/domains/amendements/dto/amendements.dto";

type Item = { label: string; value: number };

export function issuesAmendements(t: IssuesAmendementsDTO): Item[] {
    return [
        { label: "Adoptés", value: t.adoptes },
        { label: "Rejetés", value: t.rejetes },
        { label: "Tombés", value: t.tombes },
        { label: "Non soutenus", value: t.nonSoutenus },
        { label: "Retirés", value: t.retires },
        { label: "Irrecevables", value: t.irrecevables },
        { label: "En cours", value: t.enCours },
    ];
}

export function adoptionParAuteur(t: AmendementsTotalDTO): Item[] {
    return [
        { label: "Député·es en leur nom", value: t.tauxAdoptionDeputes },
        { label: "Rapporteurs", value: t.tauxAdoptionRapporteurs },
        { label: "Gouvernement", value: t.tauxAdoptionGouvernement },
    ];
}

export function nomAmendeur({ prenom, nom, groupeCode }: AmendementsDeputeDTO): string {
    return `${prenom ?? ""} ${nom ?? ""}`.trim() + (groupeCode ? ` (${groupeCode})` : "");
}

export function libelleCosignature({ groupeCode, cosignataireCode }: CosignatureDTO): string {
    return `${groupeCode ?? "—"} co-signé par ${cosignataireCode ?? "—"}`;
}
