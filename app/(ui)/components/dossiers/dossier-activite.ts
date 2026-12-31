import type { ActivityTrack } from "lana-ui";
import type { DossierDetailDTO } from "@/app/contracts/api.types";
import { compter } from "@/app/_shared/utils/compter";

// `--lana-chart-1` et `--accent` sont la même couleur dans le thème accessible : l'or s'en distingue partout.
export const ACTIVITE_CATEGORIES = [
    { id: "commission", label: "En commission", color: "var(--lana-chart-8)" },
    { id: "seance", label: "Dans l'hémicycle", color: "var(--accent)" },
];

/** L'activité d'un dossier, une ligne par type ; `null` si rien ne s'y est encore passé. */
export function buildActivite({ activite, evenements, totaux }: Pick<DossierDetailDTO, "activite" | "evenements" | "totaux">) {
    const end = activite.at(-1)?.date;
    if (!end) return null;
    // L'axe part du dépôt : le temps d'attente avant l'examen se voit.
    const start = [evenements[0]?.date ?? end, activite[0]?.date ?? end].sort()[0] ?? end;
    const rows: { id: DossierDetailDTO["activite"][number]["type"]; label: string; total: number; detail: string }[] = [
        { id: "amendements", label: "Amendements", total: totaux.amendements, detail: compter(totaux.amendements, "déposé") },
        { id: "paroles", label: "Prises de parole", total: totaux.prisesDeParole, detail: `${totaux.prisesDeParole.toLocaleString("fr-FR")} dans l'hémicycle` },
        { id: "votes", label: "Votes", total: totaux.scrutins, detail: compter(totaux.scrutins, "scrutin public", "scrutins publics") },
    ];
    const tracks: ActivityTrack[] = rows.filter((row) => row.total > 0).map(({ id, label, detail }) => ({
        id, label, detail,
        points: activite.filter((point) => point.type === id).map((point) => ({ date: point.date, value: point.nombre, category: point.instance })),
    }));
    return { start, end, tracks };
}
