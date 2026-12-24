import { err, isErr, ok } from "@/app/_shared/result-pattern/result";
import { getActeursAgeDistributionUseCase } from "@/app/domains/acteurs/use-cases/get-acteurs-age-distribution.use-case";
import { getActeursGenderDistributionUseCase } from "@/app/domains/acteurs/use-cases/get-acteurs-gender-distribution.use-case";
import { getActeurMandatsCountUseCase } from "@/app/domains/acteurs/use-cases/get-acteur-mandats-count.use-case";
import { getActeursProfessionDistributionUseCase } from "@/app/domains/acteurs/use-cases/get-acteurs-profession-distribution.use-case";
import { getActeursProfessionFamilleDistributionUseCase } from "@/app/domains/acteurs/use-cases/get-acteurs-profession-famille-distribution.use-case";
import { prismaActeursStatsRepository } from "@/app/infrastructure/acteurs/repositories/prisma-acteurs-stats.repository";
import { StatHandler } from "@/app/api/statistics/_handlers/stat-handler.types";
import {
    getDeputeParticipationEvolutionUseCase,
    getDeputePresenceAnnuelleUseCase,
    getDeputeScrutinsVolumesUseCase,
    getDeputeVotesMensuelsUseCase,
    getDeputePresenceComposantesUseCase,
    getDeputePresenceContexteUseCase,
    getDeputePresenceEvolutionUseCase,
    getDeputePresenceJoursMensuelsUseCase,
    getDeputePresenceSourcesUseCase,
} from "@/app/domains/presence/use-cases/get-presence-stats.use-case";
import { prismaPresenceStatsRepository as presenceRepo } from "@/app/infrastructure/presence/repositories/prisma-presence-stats.repository";
import { PresenceTypePeriode } from "@/app/domains/presence/entities/presence-stats.entity";
import { PRESENCE_MOYENNE_STAT_HANDLERS } from "@/app/api/statistics/_handlers/presence-moyenne.handlers";
import { courbe, parEntite, sansToutes, series } from "@/app/api/statistics/_handlers/presence-handlers.helpers";
import { lirePerimetreLegislature } from "@/app/_shared/statistics/perimetre-legislature";
import { QUESTIONS_DEPUTE_STAT_HANDLERS } from "@/app/api/statistics/_handlers/questions.handlers";
import { getDeputeRemunerationUseCase, getRemunerationSimulationUseCase } from "@/app/domains/remuneration/use-cases/get-remuneration.use-case";
import { prismaRemunerationRepository } from "@/app/infrastructure/remuneration/repositories/prisma-remuneration.repository";

/**
 * Ajoute aux stats de présence d'un député la note de contexte (prise de
 * fonction, jours attendus / présents par législature) — affichée sous le
 * libellé du graphe. Une panne de la note ne bloque pas la stat.
 *
 * Périmètre (`parEntite`) : absent = une série par législature (mode avancé par
 * défaut) ; un numéro = cette législature (fiche député, ou choix en mode
 * avancé) ; « toutes » = ses législatures confondues (lignes legislature IS
 * NULL : un député réélu y a ses jours sommés).
 */
function avecContexteDepute(handler: StatHandler): StatHandler {
    return async (params) => {
        if (!params.entityId) return err("INVALID_INPUT");
        const [stat, contexte] = await Promise.all([
            handler(params),
            getDeputePresenceContexteUseCase(presenceRepo, params.entityId, lirePerimetreLegislature(params.filters?.legislature)),
        ]);
        if (isErr(stat) || isErr(contexte) || !contexte.data) return stat;
        return ok({ ...stat.data, note: contexte.data });
    };
}

/** Présence d'un député par type d'année (civile / parlementaire / mandat), en courbe. */
function deputePresenceAnnuelle(type: PresenceTypePeriode): StatHandler {
    const handler = avecContexteDepute(parEntite(
        (uid, perimetre) => getDeputePresenceAnnuelleUseCase(presenceRepo, uid, type, perimetre),
        courbe,
        type === "mandat" ? undefined : type,
    ));
    // Pas d'année de mandat combinée (voir agg_deputes_presence_annuelle).
    return type === "mandat" ? sansToutes(handler) : handler;
}

/**
 * Le cache est géré une seule fois, de façon générique, par `route.ts`
 * (`cachedResult` dans `app/_shared/cache/cached-response.ts`), qui enveloppe
 * l'appel à `handler(params)` quel que soit le domaine/statId résolu. Les
 * handlers ci-dessous doivent rester de simples fonctions pures
 * `params -> Result<RawStatData>` et ne jamais implémenter leur propre cache.
 */
export const ACTEURS_STAT_HANDLERS: Record<string, StatHandler> = {
    "age-distribution": async (params) => {
        const legislature = params.filters?.legislature as number | undefined;
        const result = await getActeursAgeDistributionUseCase(prismaActeursStatsRepository, legislature);
        if (isErr(result)) return result;
        return ok({ shape: "distribution", items: result.data.items });
    },
    parite: async (params) => {
        const legislature = params.filters?.legislature as number | undefined;
        const result = await getActeursGenderDistributionUseCase(prismaActeursStatsRepository, legislature);
        if (isErr(result)) return result;
        return ok({ shape: "distribution", items: result.data.items });
    },
    mandats: async (params) => {
        if (!params.entityId) return err("INVALID_INPUT");
        const result = await getActeurMandatsCountUseCase(prismaActeursStatsRepository, params.entityId);
        if (isErr(result)) return result;
        return ok({ shape: "scalar", value: result.data.count, label: "mandats" });
    },
    professions: async (params) => {
        const legislature = params.filters?.legislature as number | undefined;
        if (!legislature) return err("INVALID_INPUT");

        const result = await getActeursProfessionDistributionUseCase(prismaActeursStatsRepository, legislature);
        if (isErr(result)) return result;
        return ok({ shape: "distribution", items: result.data.items });
    },
    "professions-famille": async (params) => {
        const legislature = params.filters?.legislature as number | undefined;
        if (!legislature) return err("INVALID_INPUT");

        const result = await getActeursProfessionFamilleDistributionUseCase(prismaActeursStatsRepository, legislature);
        if (isErr(result)) return result;
        return ok({ shape: "distribution", items: result.data.items });
    },

    // ── Présence d'un député (domaine presence ; filtre législature optionnel) ──
    ...QUESTIONS_DEPUTE_STAT_HANDLERS,
    "presence-sources": avecContexteDepute(parEntite((uid, p) => getDeputePresenceSourcesUseCase(presenceRepo, uid, p), series)),
    "presence-composantes": avecContexteDepute(parEntite((uid, p) => getDeputePresenceComposantesUseCase(presenceRepo, uid, p), series)),
    // Taux de présence = la courbe mensuelle.
    presence: avecContexteDepute(parEntite((uid, p) => getDeputePresenceEvolutionUseCase(presenceRepo, uid, p), courbe, "mois")),
    "presence-jours-mensuels": avecContexteDepute(parEntite((uid, p) => getDeputePresenceJoursMensuelsUseCase(presenceRepo, uid, p), courbe, "mois")),
    "presence-scrutins-evolution": avecContexteDepute(parEntite((uid, p) => getDeputeParticipationEvolutionUseCase(presenceRepo, uid, p), courbe, "mois")),
    "presence-scrutins-votes-mensuels": avecContexteDepute(parEntite((uid, p) => getDeputeVotesMensuelsUseCase(presenceRepo, uid, p), series, "mois")),
    "presence-scrutins-volumes": avecContexteDepute(parEntite((uid, p) => getDeputeScrutinsVolumesUseCase(presenceRepo, uid, p), series)),
    "presence-annee-civile": deputePresenceAnnuelle("civile"),
    "presence-annee-parlementaire": deputePresenceAnnuelle("parlementaire"),
    "presence-annee-mandat": deputePresenceAnnuelle("mandat"),

    // ── Rémunération estimée d'un député (une législature) ──
    "remuneration-mensuelle": async (params) => {
        const legislature = params.filters?.legislature as number | undefined;
        if (!params.entityId || typeof legislature !== "number") return err("INVALID_INPUT");

        const result = await getDeputeRemunerationUseCase(prismaRemunerationRepository, params.entityId, legislature);
        if (isErr(result)) return result;
        return ok({ shape: "timeseries", points: result.data.mois.map((m) => ({ label: m.mois, value: m.brut })) });
    },
    "remuneration-simulation-participation": async (params) => {
        const legislature = params.filters?.legislature as number | undefined;
        if (typeof legislature !== "number") return err("INVALID_INPUT");

        const result = await getRemunerationSimulationUseCase(prismaRemunerationRepository, legislature);
        if (isErr(result)) return result;
        return ok({
            shape: "points",
            points: result.data.points.map((p) => ({ x: p.tauxSolennels, y: p.taux, label: `${p.nom} · ${p.session}` })),
        });
    },
    "remuneration-simulation-retenues": async (params) => {
        const legislature = params.filters?.legislature as number | undefined;
        if (typeof legislature !== "number") return err("INVALID_INPUT");

        const result = await getRemunerationSimulationUseCase(prismaRemunerationRepository, legislature);
        if (isErr(result)) return result;
        return ok({
            shape: "distribution",
            items: [
                { label: "Règle réelle (votes solennels)", value: result.data.reel.retenuesTotal },
                { label: "Simulation (tous les scrutins)", value: result.data.simule.retenuesTotal },
            ],
        });
    },

    // ── Présence moyenne de tous les députés (une législature) ──
    ...PRESENCE_MOYENNE_STAT_HANDLERS,
};
