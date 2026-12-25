import type { ArenaBadgeCaseCardItem } from "@/app/(ui)/section-engine";
import { ARENA_BADGE_STYLES, ArenaBadgeVariant } from "@/app/(ui)/components/arena/arena-badge-lib.variants";
import { formatJourLongFr } from "@/app/_shared/utils/date";
import { BadgeObtentionDTO, BadgeUnit, DeputeBadgeDTO, DeputeBadgeProgressDTO } from "@/app/domains/deputes/dto/depute-badge.dto";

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

/** La mesure d'un taux ou d'un classement, dans son unité. */
function mesure(value: number, unit: BadgeUnit) {
    if (unit === "percent") return `${nombre(value)} %`;
    return unit === "rank" ? place(value) : `top ${nombre(value)} %`;
}

const toObtention = (unit: BadgeUnit) => ({ legislature, earnedOn, value }: BadgeObtentionDTO) =>
    `${legislature}e législature : le ${formatJourLongFr(earnedOn)}${value === null ? "" : ` (${mesure(value, unit)})`}`;

/** Cumul d'un compteur déjà obtenu et prochain palier. Un taux ou un classement a son historique. */
function toDetail({ current, target, unit }: DeputeBadgeProgressDTO) {
    if (unit !== "count" || current === null) return undefined;
    const prochain = (Math.floor(current / target) + 1) * target;
    return `Au total : ${nombre(current)} (prochain palier : ${nombre(prochain)})`;
}

/** Ce que la bulle dit d'un badge obtenu : quand, combien de fois, et où l'on en est. */
function toEarned({ earnedOn, timesEarned, history, progress }: DeputeBadgeDTO & { earnedOn: string }) {
    return {
        earnedOn: formatJourLongFr(earnedOn),
        ...(history.length > 0 ? { history: history.map(toObtention(progress.unit)) } : { detail: toDetail(progress) }),
        ...(timesEarned > 1 && { times: timesEarned }),
    };
}

/** Étui d'un député ou d'un groupe : les badges lus en base, au format de la carte d'arène. */
export function toBadgeCaseItems(badges: DeputeBadgeDTO[]): ArenaBadgeCaseCardItem[] {
    return badges.map((badge) => ({
        id: badge.id,
        variant: isBadgeShape(badge.shape) ? badge.shape : "etoile",
        label: badge.label,
        description: badge.description,
        ...(badge.earnedOn
            ? toEarned({ ...badge, earnedOn: badge.earnedOn })
            : { locked: true, progress: toProgress(badge.progress) }),
    }));
}
