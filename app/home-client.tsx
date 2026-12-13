"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { ArrowRight } from "lucide-react";
import { useInitialAsyncData } from "@/app/(ui)/_shared/hook/use-initial-async-data";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { useNearViewport } from "@/app/(ui)/_shared/hook/use-near-viewport";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { scrutinsGateway } from "@/app/(ui)/gateways/scrutins/scrutins.gateway";
import { legislaturesGateway } from "@/app/(ui)/gateways/legislatures/legislatures.gateway";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { libelleLegislature } from "@/app/domains/legislatures/institutions";
import { HomeVitrine } from "@/app/(ui)/components/home/home-vitrine";
import { chiffresVitrine } from "@/app/(ui)/components/home/home-vitrine.helpers";
import { HomeMois } from "@/app/(ui)/components/home/home-mois";
import { HomeArene } from "@/app/(ui)/components/home/home-arene";
import { HOME_DERNIERS_VOTES } from "@/app/(ui)/components/home/home-mois.helpers";
import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";
import { resumeLegislaturesCouvertes } from "@/app/(ui)/components/home/home-legislatures";
import { ScrollProgressLib } from "@/app/(ui)/component-library/molecules/scroll-progress/scroll-progress-lib";
import type { HomeData } from "@/app/home-data";

/** Logo Députédex, dans les deux versions ; le CSS du thème affiche la bonne. */
function LogoDeputedex({ alt, priority = false }: { alt: string; priority?: boolean }) {
    return (
        <>
            <Image src="/assets/imgs/ASS_DEX_LIGHT.svg" alt={alt} width={300} height={174} priority={priority} className="home__logo-clair" />
            <Image src="/assets/imgs/ASS_DEX_ACC.svg" alt="" width={300} height={174} className="home__logo-sombre" />
        </>
    );
}
/**
 * Accueil. Il présente la législature EN COURS lue en base, pas celle du
 * sélecteur global : changer de législature ailleurs sur le site ne modifie pas
 * l'accueil (le sélecteur y est masqué).
 *
 * Trois temps : le héros, de la hauteur de la fenêtre, dans un cadre d'arène
 * (logo, ce qu'est le site, deux accès directs, l'hémicycle en chiffres) ;
 * l'Assemblée en chiffres, une tuile par rubrique ; l'actu du mois, en une de
 * journal.
 *
 * Le haut de la page arrive du serveur (`initial`, voir `getHomeData`) ; un bloc
 * indisponible côté serveur (`null`) est rechargé ici. Les données de l'Assemblée
 * en chiffres et de l'actu ne sont chargées que quand leur section approche de
 * l'écran, comme les sections paresseuses des fiches (`useNearViewport`).
 */
export default function HomeClient({ initial }: { initial: HomeData }) {
    const current = useInitialAsyncData(initial.legislature, () => legislaturesGateway.getCurrent(), "current");
    const toutes = useInitialAsyncData(initial.legislatures, () => legislaturesGateway.getAll(), "all");
    const numero = current.data?.number ?? null;
    const pour = <T,>(charger: (n: number) => Promise<T>, visible = true) => (numero === null || !visible ? null : () => charger(numero));
    const { ref: vitrineRef, near: vitrineProche } = useNearViewport<HTMLDivElement>();
    const { ref: actuRef, near: actuProche } = useNearViewport<HTMLDivElement>();
    const groupes = useInitialAsyncData(initial.groupes, pour((n) => groupesGateway.getGroupesCards(n)), `groupes|${numero}`);
    const chiffres = useInitialAsyncData(initial.chiffres, pour((n) => legislaturesGateway.getChiffres(n)), `chiffres|${numero}`);
    // Les derniers scrutins importants (liste par défaut, la plus récente d'abord).
    // Les derniers scrutins importants (liste par défaut, la plus récente d'abord) : tuile Scrutins et une de l'actu.
    const derniers = useAsyncData(
        pour((n) => scrutinsGateway.getScrutinsList(n, { pageSize: String(HOME_DERNIERS_VOTES) }), vitrineProche || actuProche),
        `derniers|${numero}`,
    );
    const tendances = useAsyncData(pour((n) => deputesGateway.getDeputesTendances(n), actuProche), `tendances|${numero}`);
    const plusSerre = useAsyncData(pour((n) => scrutinsGateway.getScrutinPlusSerre(n), actuProche), `serre|${numero}`);
    const positions = useAsyncData(
        pour((n) => statisticsGateway.fetchStat("votes", "positions", { filters: { legislature: n } }), vitrineProche),
        `positions|${numero}`,
    );
    const participation = useAsyncData(
        vitrineProche ? () => statisticsGateway.fetchStat("scrutins", "participation", {}) : null,
        "participation",
    );
    const presence = useAsyncData(
        pour((n) => statisticsGateway.fetchStat("legislatures", "presence-moyenne-deputes-presents", { filters: { legislature: n } }), vitrineProche),
        `presence|${numero}`,
    );

    const couvertes = resumeLegislaturesCouvertes(toutes.data ?? []);
    const c = useMemo(() => chiffresVitrine(chiffres.data ?? null, groupes.data ?? []), [chiffres.data, groupes.data]);
    const dernierVote = derniers.data?.items[0] ?? null;
    const enErreur = [chiffres, groupes, positions, participation, presence].filter((bloc) => bloc.error);
    const sections = useMemo(() => [
        { id: "home-accueil", label: "Accueil" },
        { id: "home-chiffres", label: "En chiffres" },
        ...(numero !== null ? [{ id: "home-actu", label: "L'actu" }] : []),
    ], [numero]);

    return (
        <div className="home">
            <section id="home-accueil" className="home__hero" aria-labelledby="home-titre">
                <HomeArene embleme={<LogoDeputedex alt="" />}>
                    <div className="home__logo">
                        <LogoDeputedex alt="Députédex - base de données des députés français" priority />
                    </div>

                    <h1 id="home-titre" className="home__title">Bienvenue sur Députédex</h1>
                    <p className="subtitle home__lead">
                        La base de données interactive des députés français : mandats, groupes
                        parlementaires, scrutins, votes et statistiques de l&apos;Assemblée nationale.
                    </p>

                    {couvertes && <p className="home__coverage">{couvertes}</p>}

                    <div className="home__actions">
                        <Link href="/deputydex" className="btn-lib btn-lib--primary btn-lib--medium">Trouver un député</Link>
                        <Link href="/scrutins" className="btn-lib btn-lib--secondary btn-lib--medium">Voir les derniers votes</Link>
                    </div>

                    <Link href="/hemicycle" className="home__hemicycle">
                        <span className="home__hemicycle-legende">
                            {numero !== null && <span className="page-pill">{libelleLegislature(numero)} en cours</span>}
                            {c.hemicycle.valeur !== null && (
                                <span>
                                    {c.hemicycle.valeur.toLocaleString("fr-FR")} sièges, {c.groupes.valeur} {c.groupes.libelle}
                                    {c.scrutins.valeur !== null && `, ${c.scrutins.valeur.toLocaleString("fr-FR")} ${c.scrutins.libelle}`}
                                </span>
                            )}
                            <span className="home__hemicycle-lien">Explorer l&apos;hémicycle <ArrowRight size={14} aria-hidden="true" /></span>
                        </span>
                    </Link>
                </HomeArene>
            </section>

            <div ref={vitrineRef}>
                <HomeVitrine
                    c={c}
                    debut={current.data?.startDate ?? null}
                    dernierVote={dernierVote}
                    presence={presence.data ?? null}
                    positions={positions.data ?? null}
                    participation={participation.data ?? null}
                    onRetry={enErreur.length > 0 ? () => enErreur.forEach((bloc) => bloc.retry()) : null}
                />
            </div>

            {/* Toujours monté : l'observateur de l'actu doit trouver l'élément dès le premier rendu. */}
            <div ref={actuRef}>
                {numero !== null && <HomeMois derniers={derniers} tendances={tendances} plusSerre={plusSerre} />}
            </div>

            {/* Bord droit : où en est-on dans la page, et accès direct à chaque section. */}
            <ScrollProgressLib sections={sections} ariaLabel="Sections de l'accueil" />
        </div>
    );
}
