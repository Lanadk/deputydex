import type { AmendementAuteurDTO, AmendementListItemDTO } from "@/app/contracts/api.types";

/** « Amendement n° CL9 », « Sous-amendement n° 200 ». */
export function amendementTitle({ numero, estSousAmendement }: Pick<AmendementListItemDTO, "numero" | "estSousAmendement">): string {
    const name = estSousAmendement ? "Sous-amendement" : "Amendement";
    return numero ? `${name} n° ${numero}` : name;
}

export const INSTANCE_LABELS: Record<AmendementListItemDTO["instance"], string> = {
    seance: "En séance publique",
    commission: "En commission",
};

/** Un rapporteur dépose au nom de sa commission, pas de son groupe. */
export function auteurLabel({ nom, type }: Pick<AmendementAuteurDTO, "nom" | "type">): string {
    return type === "rapporteur" ? `${nom}, au nom de la commission` : nom;
}
