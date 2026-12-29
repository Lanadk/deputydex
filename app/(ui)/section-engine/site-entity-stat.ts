"use client";

import { STATS_CATALOG } from "@/app/(ui)/_shared/statistics/catalog/stats-catalog";
import type { StatDefinition } from "@/app/(ui)/_shared/statistics/catalog/stat-definition.types";
import { useStatData } from "@/app/(ui)/_shared/statistics/data/use-stat-data";
import type { UseEntityStat } from "@/app/(ui)/section-engine/blocks/entity-chart/entity-chart-config.types";

/** Utilisée uniquement si `statDomain`/`statSlug` ne correspond à aucune stat enregistrée (erreur de config, ne devrait jamais arriver en prod) — évite d'appeler `useStatData` avec `undefined` (violerait les règles des hooks / crasherait dans `isContextReady`). */
const FALLBACK_DEFINITION: StatDefinition = {
    id: "",
    slug: "",
    domain: "groupes",
    scope: "aggregate",
    title: "",
    category: "",
    keywords: [],
    methodology: "",
    dataShape: "multi-series",
};

/** La statistique d'un graphique d'entités, prise dans le catalogue du site. */
export const useSiteEntityStat: UseEntityStat = ({ statDomain, statSlug }, legislature) => {
    const definition = STATS_CATALOG
        .flatMap((module) => module.stats)
        .find((stat) => stat.domain === statDomain && stat.slug === statSlug);
    const { data, loading } = useStatData(definition ?? FALLBACK_DEFINITION, { filters: { legislature } });

    return definition ? { data, loading } : null;
};
