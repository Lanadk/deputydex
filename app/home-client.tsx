"use client";

import Image from "next/image";
import Link from "next/link";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { useInitialAsyncData } from "@/app/(ui)/_shared/hook/use-initial-async-data";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { scrutinsGateway } from "@/app/(ui)/gateways/scrutins/scrutins.gateway";
import { legislaturesGateway } from "@/app/(ui)/gateways/legislatures/legislatures.gateway";
import { statisticsGateway } from "@/app/(ui)/gateways/statistics/statistics.gateway";
import { libelleLegislature } from "@/app/domains/legislatures/institutions";
import { HomeVitrine } from "@/app/(ui)/components/home/home-vitrine";
import { chiffresVitrine } from "@/app/(ui)/components/home/home-vitrine.helpers";
import { HomeMois } from "@/app/(ui)/components/home/home-mois";
import { HOME_DERNIERS_VOTES } from "@/app/(ui)/components/home/home-mois.helpers";
import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";
import { resumeLegislaturesCouvertes } from "@/app/(ui)/components/home/home-legislatures";
import { ScrollProgressLib } from "@/app/(ui)/component-library/molecules/scroll-progress/scroll-progress-lib";
import { scrutinResultatColor } from "@/app/(ui)/_shared/adapter/scrutin-resultat.adapter";
import { capitalizeFirst } from "@/app/_shared/utils/string";
import { formatJourCourtFr } from "@/app/_shared/utils/date";
import type { HomeData } from "@/app/home-data";

/**
 * Accueil. Il présente la législature EN COURS lue en base, pas celle du
 * sélecteur global : changer de législature ailleurs sur le site ne modifie pas
 * l'accueil (le sélecteur y est masqué).
 *
 * Trois temps : le héros centré, de la hauteur de la fenêtre (le dernier vote,
 * ce qu'est le site, l'hémicycle aux couleurs des groupes) ; l'Assemblée en
 * chiffres, une tuile par rubrique ; l'actu du mois, en une de journal.
 *
 * Toutes les données arrivent du serveur (`initial`, voir `getHomeData`) : aucun
 * appel API au chargement. Un bloc indisponible côté serveur (`null`) est
 * rechargé ici, avec chargement, erreur et « Réessayer ».
 */
export default function HomeClient({ initial }: { initial: HomeData }) {
    const { resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setMounted(true);
    }, []);

    const current = useInitialAsyncData(initial.legislature, () => legislaturesGateway.getCurrent(), "current");
    const toutes = useInitialAsyncData(initial.legislatures, () => legislaturesGateway.getAll(), "all");
    const numero = current.data?.number ?? null;
    const pour = <T,>(charger: (n: number) => Promise<T>) => (numero === null ? null : () => charger(numero));
    const groupes = useInitialAsyncData(initial.groupes, pour((n) => groupesGateway.getGroupesCards(n)), `groupes|${numero}`);
    const chiffres = useInitialAsyncData(initial.chiffres, pour((n) => legislaturesGateway.getChiffres(n)), `chiffres|${numero}`);
    // Les derniers scrutins importants (liste par défaut, la plus récente d'abord).
    const derniers = useInitialAsyncData(
        initial.derniers,
        pour((n) => scrutinsGateway.getScrutinsList(n, { pageSize: String(HOME_DERNIERS_VOTES) })),
        `derniers|${numero}`,
    );
    const tendances = useInitialAsyncData(initial.tendances, pour((n) => deputesGateway.getDeputesTendances(n)), `tendances|${numero}`);
    const plusSerre = useInitialAsyncData(initial.plusSerre, pour((n) => scrutinsGateway.getScrutinPlusSerre(n)), `serre|${numero}`);
    const positions = useInitialAsyncData(
        initial.positions,
        pour((n) => statisticsGateway.fetchStat("votes", "positions", { filters: { legislature: n } })),
        `positions|${numero}`,
    );
    const participation = useInitialAsyncData(initial.participation, () => statisticsGateway.fetchStat("scrutins", "participation", {}), "participation");
    const presence = useInitialAsyncData(
        initial.presence,
        pour((n) => statisticsGateway.fetchStat("legislatures", "presence-moyenne-deputes-presents", { filters: { legislature: n } })),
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
                <div className="home__logo">
                    {mounted && (
                        <Image
                            src={
                                resolvedTheme === "light"
                                    ? "/assets/imgs/ASS_DEX_LIGHT.svg"
                                    : "/assets/imgs/ASS_DEX_ACC.svg"
                            }
                            alt="Députédex - base de données des députés français"
                            width={300}
                            height={174}
                            priority
                        />
                    )}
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
                            <span>{c.hemicycle.valeur.toLocaleString("fr-FR")} sièges, {c.groupes.valeur} {c.groupes.libelle}</span>
                        )}
                        <span className="home__hemicycle-lien">Explorer l&apos;hémicycle <ArrowRight size={14} aria-hidden="true" /></span>
                    </span>
                </Link>

                {dernierVote && (
                    <Link href={`/scrutins/${dernierVote.uid}`} className="home__annonce">
                        <span className="home__annonce-badge">Dernier vote</span>
                        <span className="home__annonce-titre">{capitalizeFirst(dernierVote.titre ?? dernierVote.objet.libelle)}</span>
                        <span className="home__annonce-verdict" style={{ color: scrutinResultatColor(dernierVote.resultat.isAdopte) }}>
                            {dernierVote.resultat.isAdopte ? "adopté" : "rejeté"}
                            {dernierVote.date && ` le ${formatJourCourtFr(dernierVote.date)}`}
                        </span>
                        <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                )}
            </section>

            <HomeVitrine
                c={c}
                debut={current.data?.startDate ?? null}
                dernierVote={dernierVote}
                presence={presence.data ?? null}
                positions={positions.data ?? null}
                participation={participation.data ?? null}
                onRetry={enErreur.length > 0 ? () => enErreur.forEach((bloc) => bloc.retry()) : null}
            />

            {numero !== null && <HomeMois derniers={derniers} tendances={tendances} plusSerre={plusSerre} />}

            {/* Bord droit : où en est-on dans la page, et accès direct à chaque section. */}
            <ScrollProgressLib sections={sections} ariaLabel="Sections de l'accueil" />
        </div>
    );
}
