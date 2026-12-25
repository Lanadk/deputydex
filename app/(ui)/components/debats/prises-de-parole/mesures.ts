import { formatDuree } from "@/app/_shared/utils/duree";
import type { MesuresParoleDTO } from "@/app/domains/debats/dto/prises-de-parole.dto";

export type MesureParole = "mots" | "prisesDeParole" | "temps";

export const MESURES_PAROLE: Record<MesureParole, {
    label: string;
    valeur: (l: MesuresParoleDTO) => number;
    format: (n: number) => string;
}> = {
    mots: { label: "Mots", valeur: (l) => l.mots, format: (n) => n.toLocaleString("fr-FR") },
    prisesDeParole: { label: "Prises de parole", valeur: (l) => l.prisesDeParole, format: (n) => n.toLocaleString("fr-FR") },
    temps: { label: "Temps de parole", valeur: (l) => l.tempsSecondes ?? 0, format: formatDuree },
};

export const formatTemps = (secondes: number | null) => (secondes === null ? "—" : formatDuree(secondes));
