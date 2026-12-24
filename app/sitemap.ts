import type { MetadataRoute } from "next";
import { SITE_URL } from "@/app/_shared/seo/seo.config";
import { getCurrentLegislatureUseCase } from "@/app/domains/legislatures/use-cases/get-current-legislature.use-case";
import { prismaLegislaturesRepository } from "@/app/infrastructure/legislatures/repositories/prisma-legislatures.repository";
import { getGroupeCardsUseCase } from "@/app/domains/groupes/use-cases/get-groupe-cards.use-case";
import { prismaGroupesCardsRepository } from "@/app/infrastructure/groupes/repositories/prisma-groupes-cards.repository";
import { getDeputesListUseCase } from "@/app/domains/deputes/use-cases/get-deputes-list.use-case";
import { prismaDeputeListRepository } from "@/app/infrastructure/deputes/repositories/prisma-depute-list.repository";
import { deputePath } from "@/app/(ui)/(views)/(db)/deputes/[uid]/depute-seo";
import { groupeDeputesPath } from "@/app/(ui)/(views)/(db)/groupes/[code]/deputes/groupe-deputes-seo";
import { isOk } from "@/app/_shared/result-pattern/result";
import { cheminGraphique } from "@/app/(ui)/components/methodologie/lien-comprendre";
import { GRAPHIQUES_PRESENCE_DEPUTE } from "@/app/(ui)/components/methodologie/explications/presence-depute";
import { KEY_FIGURE_THEMES } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes.registry";

// Rendu à chaque requête : jamais pré-rendu au build, qui n'a pas accès à la base (un sitemap
// pré-rendu là perdrait les groupes et les députés, et resterait figé ainsi jusqu'au prochain déploiement).
export const dynamic = "force-dynamic";

const STATIC_ROUTES: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/deputes`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/groupes`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/hemicycle`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/scrutins`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/debats`, changeFrequency: "daily", priority: 0.7 },
        { url: `${SITE_URL}/debats/seances`, changeFrequency: "daily", priority: 0.6 },
        { url: `${SITE_URL}/debats/questions-au-gouvernement`, changeFrequency: "daily", priority: 0.6 },
        { url: `${SITE_URL}/debats/questions-ecrites`, changeFrequency: "daily", priority: 0.6 },
        { url: `${SITE_URL}/debats/questions-orales`, changeFrequency: "daily", priority: 0.6 },
        { url: `${SITE_URL}/classement`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/legislatures`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/statistics`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/statistics/chiffres-cles`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/statistics/avance`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/data-sources`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/methodologie`, changeFrequency: "monthly", priority: 0.4 },
    ...GRAPHIQUES_PRESENCE_DEPUTE.map((g) => ({ url: `${SITE_URL}${cheminGraphique(g.id)}`, changeFrequency: "monthly" as const, priority: 0.3 })),
    { url: `${SITE_URL}/about-us`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${SITE_URL}/contribute`, changeFrequency: "monthly", priority: 0.3 },
];

/**
 * Une entrée par thème "Chiffres clés" ayant du contenu réel
 * (`theme.sections.length > 0`) — un thème encore vide affiche juste
 * "Bientôt disponible" (voir `[theme]/theme-page-client.tsx`), pas assez de
 * contenu pour justifier une indexation. Dérivé de `KEY_FIGURE_THEMES`
 * plutôt que listé en dur : un thème qui gagne son contenu apparaît ici
 * automatiquement, sans y penser.
 */
function getChiffresClesRoutes(): MetadataRoute.Sitemap {
    return KEY_FIGURE_THEMES.filter((theme) => theme.sections.length > 0).map((theme) => ({
        url: `${SITE_URL}/statistics/chiffres-cles/${theme.slug}`,
        changeFrequency: "weekly" as const,
        priority: 0.6,
    }));
}

/**
 * Les routes issues de la base : un échec ne doit jamais faire échouer le sitemap
 * (DB injoignable) — la section concernée est simplement omise.
 */
async function safeRoutes(
    label: string,
    load: (legislature: number) => Promise<MetadataRoute.Sitemap>
): Promise<MetadataRoute.Sitemap> {
    try {
        const legislatureResult = await getCurrentLegislatureUseCase(prismaLegislaturesRepository);
        if (!isOk(legislatureResult)) return [];
        return await load(legislatureResult.data.number);
    } catch (e) {
        console.error(`sitemap: failed to fetch ${label} routes`, e);
        return [];
    }
}

const getGroupeRoutes = () =>
    safeRoutes("groupe", async (legislature) => {
        const cardsResult = await getGroupeCardsUseCase(prismaGroupesCardsRepository, legislature);
        if (!isOk(cardsResult)) return [];

        return cardsResult.data.flatMap((groupe) => [
            {
                url: `${SITE_URL}/groupes/${groupe.groupeCode}`,
                changeFrequency: "daily" as const,
                priority: 0.6,
            },
            {
                url: `${SITE_URL}${groupeDeputesPath(groupe.groupeCode)}`,
                changeFrequency: "weekly" as const,
                priority: 0.6,
            },
        ]);
    });

/** Députés en exercice de la législature courante. */
const getDeputeRoutes = () =>
    safeRoutes("depute", async (legislature) => {
        const listResult = await getDeputesListUseCase(prismaDeputeListRepository, legislature);
        if (!isOk(listResult)) return [];

        return listResult.data.map((depute) => ({
            url: `${SITE_URL}${deputePath(depute.uid)}`,
            changeFrequency: "weekly" as const,
            priority: 0.7,
        }));
    });

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const [groupeRoutes, deputeRoutes] = await Promise.all([getGroupeRoutes(), getDeputeRoutes()]);
    return [...STATIC_ROUTES, ...getChiffresClesRoutes(), ...groupeRoutes, ...deputeRoutes];
}
