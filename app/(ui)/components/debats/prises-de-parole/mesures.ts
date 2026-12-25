import type { MesuresParoleDTO } from "@/app/domains/debats/dto/prises-de-parole.dto";

export type MesureParole = "prisesDeParole" | "mots";

export const MESURES_PAROLE: Record<MesureParole, { label: string; valeur: (l: MesuresParoleDTO) => number }> = {
    prisesDeParole: { label: "Prises de parole", valeur: (l) => l.prisesDeParole },
    mots: { label: "Mots", valeur: (l) => l.mots },
};
