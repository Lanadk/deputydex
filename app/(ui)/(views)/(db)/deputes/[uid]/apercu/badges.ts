import type { ArenaBadgeCaseCardItem } from "@/app/(ui)/section-engine";
import { ARENA_BADGE_STYLES, ArenaBadgeVariant } from "@/app/(ui)/components/arena/arena-badge-lib.variants";
import { formatJourLongFr } from "@/app/_shared/utils/date";
import { DeputeBadgeDTO, DeputeBadgeProgressDTO } from "@/app/domains/deputes/dto/depute-badge.dto";

const isBadgeShape = (shape: string): shape is ArenaBadgeVariant => Object.hasOwn(ARENA_BADGE_STYLES, shape);

const nombre = (n: number) => n.toLocaleString("fr-FR");

const place = (n: number) => (n === 1 ? "1re place" : `${nombre(n)}e place`);

/** Avancement d'un badge à obtenir : texte et part du chemin (0 à 1) ; absent quand rien n'est mesurable. */
function toProgress({ current, target, unit, legislature }: DeputeBadgeProgressDTO) {
    // Un compteur sans occurrence vaut zéro ; un taux ou une place sans mesure ne s'affiche pas.
    if (unit === "count") {
        return { label: `${nombre(current ?? 0)} / ${nombre(target)}`, ratio: (current ?? 0) / target };
    }
    if (current === null) return undefined;
    const periode = legislature === null ? "" : `En ${legislature}e : `;
    if (unit === "rank") {
        return { label: `${periode}${place(current)} (objectif : ${place(target)})`, ratio: target / current };
    }
    return unit === "percent"
        ? { label: `${periode}${nombre(current)} % (objectif : ${nombre(target)} %)`, ratio: current / target }
        : { label: `${periode}top ${nombre(current)} % (objectif : top ${nombre(target)} %)`, ratio: target / current };
}

/** Étui d'un député ou d'un groupe : les badges lus en base, au format de la carte d'arène. */
export function toBadgeCaseItems(badges: DeputeBadgeDTO[]): ArenaBadgeCaseCardItem[] {
    return badges.map((badge) => ({
        id: badge.id,
        // Forme inconnue du front (référentiel en avance) : le badge reste affiché.
        variant: isBadgeShape(badge.shape) ? badge.shape : "etoile",
        label: badge.label,
        description: badge.description,
        ...(badge.earnedOn
            ? { earnedOn: formatJourLongFr(badge.earnedOn), ...(badge.timesEarned > 1 && { times: badge.timesEarned }) }
            : { locked: true, progress: toProgress(badge.progress) }),
    }));
}
