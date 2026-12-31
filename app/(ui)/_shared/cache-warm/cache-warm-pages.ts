import { CacheWarmReport, CacheWarmTask, runCacheWarmTasks } from "@/app/_shared/cache/cache-warm";
import { internalBaseUrl } from "@/app/_shared/http/internal-base-url";
import { amendementsGateway } from "@/app/(ui)/gateways/amendements/amendements.gateway";
import { dossiersGateway } from "@/app/(ui)/gateways/dossiers/dossiers.gateway";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";
import { legislaturesGateway } from "@/app/(ui)/gateways/legislatures/legislatures.gateway";
import { scrutinsGateway } from "@/app/(ui)/gateways/scrutins/scrutins.gateway";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { HOME_DERNIERS_VOTES } from "@/app/(ui)/components/home/home-mois.helpers";
import { DEFAULT_FILTERS } from "@/app/(ui)/(views)/(db)/scrutins/scrutins-page.constants";
import { KeyFigureTheme, themesDisponibles } from "@/app/(ui)/(views)/(db)/statistics/chiffres-cles/themes.registry";

/**
 * Préchauffage des pages du menu, pour la législature en cours : les mêmes
 * appels que ces pages font à l'ouverture, par les mêmes gateways et configs de
 * sections. Les URLs, donc les clés du cache serveur, sont ainsi celles d'un
 * vrai visiteur, et une page qui change d'appels est préchauffée en conséquence.
 *
 * Les hubs `/statistics` et `/statistics/chiffres-cles` ne chargent aucune donnée.
 */
async function getPage(path: string): Promise<void> {
    const res = await fetch(`${internalBaseUrl()}${path}`);
    // Lu jusqu'au bout : la page n'est rendue (et ses lectures mises en cache) qu'en entier.
    await res.text();
    if (!res.ok) throw new Error(`GET ${path} → ${res.status}`);
}

/** Une tâche par section de chaque thème Chiffres clés publié, avec les params de `theme-page-client.tsx`. */
export function keyFigureThemeTasks(legislature: number, themes: KeyFigureTheme[] = themesDisponibles()): CacheWarmTask[] {
    return themes.flatMap((theme) =>
        theme.sections.flatMap(({ id, gatewayFn }) =>
            gatewayFn
                ? [{ label: `/statistics/chiffres-cles/${theme.slug} · ${id}`, run: () => gatewayFn({ legislature }) }]
                : []
        )
    );
}

export function menuPageTasks(legislature: number): CacheWarmTask[] {
    return [
        { label: "/", run: () => getPage("/") },
        // Chargés par l'accueil à l'approche de leur section, avec les paramètres de `home-client.tsx`.
        { label: "/ · derniers scrutins", run: () => scrutinsGateway.getScrutinsList(legislature, { pageSize: String(HOME_DERNIERS_VOTES) }) },
        { label: "/ · députés du mois", run: () => deputesGateway.getDeputesTendances(legislature) },
        { label: "/ · scrutin le plus serré", run: () => scrutinsGateway.getScrutinPlusSerre(legislature) },
        { label: "/ · positions de vote", run: () => statisticsGateway.fetchStat("votes", "positions", { filters: { legislature } }) },
        { label: "/ · participation", run: () => statisticsGateway.fetchStat("scrutins", "participation", {}) },
        { label: "/ · présence", run: () => statisticsGateway.fetchStat("legislatures", "presence-moyenne-deputes-presents", { filters: { legislature } }) },
        // Partagés par plusieurs pages (et sections) : en tête, pour qu'elles les trouvent en cache.
        { label: "/deputes, /hemicycle · cartes députés", run: () => deputesGateway.getDeputesCards(legislature) },
        { label: "/groupes, /hemicycle · cartes groupes", run: () => groupesGateway.getGroupesCards(legislature) },
        { label: "/hemicycle · présidence", run: () => legislaturesGateway.getPresidenceAssemblee(legislature) },
        // Mêmes paramètres que `scrutins-page-client.tsx` à l'ouverture (recherche vide, page 1).
        { label: "/scrutins", run: () => scrutinsGateway.getScrutinsList(legislature, { ...DEFAULT_FILTERS, q: "", page: "1" }) },
        { label: "/dossiers", run: () => dossiersGateway.getDossiersList(legislature, { q: "", statut: "", type: "", du: "", au: "", page: 1 }) },
        { label: "/amendements · filtres", run: () => amendementsGateway.getAmendementOptions(legislature, { issue: "", instance: "", groupe: "", depute: "", dossier: "", du: "", au: "" }) },
        { label: "/legislatures · frise", run: () => legislaturesGateway.getFrise() },
        { label: "/legislatures · chiffres", run: () => legislaturesGateway.getChiffres(legislature) },
        { label: "/legislatures · organisation", run: () => legislaturesGateway.getOrganisation(legislature) },
    ];
}

/** Préchauffe les pages du menu et les thèmes Chiffres clés de la législature en cours. */
export async function warmPagesCache(): Promise<CacheWarmReport> {
    const startedAt = Date.now();
    // Ce que charge `LegislatureProvider` sur toutes les pages.
    const [current] = await Promise.all([legislaturesGateway.getCurrent(), legislaturesGateway.getAll()]);
    if (!current) throw new Error("Législature en cours introuvable");

    const { total, failures } = await runCacheWarmTasks([
        ...menuPageTasks(current.number),
        ...keyFigureThemeTasks(current.number),
    ]);
    return { total: total + 2, failures, durationMs: Date.now() - startedAt };
}
