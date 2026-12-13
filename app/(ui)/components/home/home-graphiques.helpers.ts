import { RawStatData } from "@/app/_shared/statistics/raw-stat-data.types";

export type Valeur = { label: string; value: number };

/** Les valeurs d'une stat « distribution » (vide sinon, ou pas encore chargée). */
export function valeursDistribution(stat: RawStatData | null): Valeur[] {
    return stat?.shape === "distribution" ? stat.items : [];
}

/** Les points d'une stat « série temporelle » (vide sinon, ou pas encore chargée). */
export function pointsSerie(stat: RawStatData | null): Valeur[] {
    return stat?.shape === "timeseries" ? stat.points : [];
}

/** Points mensuels (`label` AAAA-MM) à partir du mois de `debut` (AAAA-MM-JJ). */
export function depuisLeMois(points: Valeur[], debut: string | null): Valeur[] {
    if (!debut) return points;
    const mois = debut.slice(0, 7);
    return points.filter((p) => p.label >= mois);
}

const JOUR_MS = 86_400_000;
const jourIso = (t: number) => new Date(t).toISOString().slice(0, 10);

/**
 * Les `nombre` dernières semaines (lundi → dimanche) jusqu'à la plus récente
 * des `dates` (AAAA-MM-JJ) : une colonne de 7 dates par semaine, `null` après
 * cette date. Aucune date : aucune semaine.
 */
export function dernieresSemaines(dates: string[], nombre: number): (string | null)[][] {
    const fin = dates.reduce<string | null>((max, d) => (max === null || d > max ? d : max), null);
    if (fin === null) return [];

    const finT = Date.parse(`${fin}T00:00:00Z`);
    const lundiFin = finT - ((new Date(finT).getUTCDay() + 6) % 7) * JOUR_MS;
    const debutT = lundiFin - (nombre - 1) * 7 * JOUR_MS;
    return Array.from({ length: nombre }, (_, s) =>
        Array.from({ length: 7 }, (_, d) => {
            const t = debutT + (s * 7 + d) * JOUR_MS;
            return t > finT ? null : jourIso(t);
        }),
    );
}

/** Niveaux de couleur du calendrier (`--activity-calendar-1…4`). */
const NIVEAUX = 4;

export type PresenceAssemblee = {
    /** Une colonne par semaine ; `level` 0 : pas de séance ; `null` : après le dernier jour connu. */
    semaines: ({ date: string; level: number } | null)[][];
    /** Jours de séance sur la période affichée. */
    joursActifs: number;
    /** Moyenne des députés présents sur les jours de séance affichés ; null sans séance. */
    moyenne: number | null;
};

/**
 * Calendrier de présence de l'Assemblée (stat « députés présents, jour par
 * jour », un point par jour de séance, `label` AAAA-MM-JJ) : la case d'un jour
 * est d'autant plus foncée que les députés présents y étaient nombreux,
 * relativement au jour le plus fréquenté de la période ; sans séance, vide.
 */
export function presenceAssemblee(points: Valeur[], nombre: number): PresenceAssemblee {
    const semaines = dernieresSemaines(points.map((p) => p.label), nombre);
    const affiches = new Set(semaines.flat());
    const visibles = points.filter((p) => affiches.has(p.label) && p.value > 0);
    const max = visibles.reduce((m, p) => Math.max(m, p.value), 0);
    const niveaux = new Map(visibles.map((p) => [p.label, Math.max(1, Math.ceil((p.value / max) * NIVEAUX))]));

    return {
        semaines: semaines.map((semaine) => semaine.map((date) => (date === null ? null : { date, level: niveaux.get(date) ?? 0 }))),
        joursActifs: visibles.length,
        moyenne: visibles.length > 0 ? Math.round(visibles.reduce((s, p) => s + p.value, 0) / visibles.length) : null,
    };
}

export type ArcAnneau = Valeur & { part: number; debut: number };

/** Parts d'un anneau : chaque valeur, sa part du total (0–1) et où elle commence. */
export function arcsAnneau(valeurs: Valeur[]): ArcAnneau[] {
    const total = valeurs.reduce((somme, v) => somme + v.value, 0);
    if (total <= 0) return [];
    let debut = 0;
    return valeurs.map((v) => {
        const arc = { ...v, part: v.value / total, debut };
        debut += arc.part;
        return arc;
    });
}

/**
 * Tracé d'une courbe dans un cadre `largeur` × `hauteur` (y vers le bas),
 * entre le minimum et le maximum des valeurs. Moins de deux points : rien.
 */
export function traceCourbe(valeurs: number[], largeur: number, hauteur: number): string {
    if (valeurs.length < 2) return "";
    const min = Math.min(...valeurs);
    const ecart = Math.max(...valeurs) - min || 1;
    const pas = largeur / (valeurs.length - 1);
    const arrondi = (n: number) => Math.round(n * 10) / 10;
    return valeurs
        .map((v, i) => `${arrondi(i * pas)},${arrondi(hauteur - ((v - min) / ecart) * hauteur)}`)
        .join(" ");
}
