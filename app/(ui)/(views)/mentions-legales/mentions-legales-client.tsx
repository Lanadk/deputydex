"use client";

import React from "react";
import { Copyright, UserRound, Server, ShieldCheck, Database, Lock, Scale } from "lucide-react";
import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { AnchorLayout } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-layout";
import { AnchorSectionBlockLib } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor-section-block-lib";
import { AnchorSection } from "@/app/(ui)/component-library/template/sections/anchor-section/anchor.types";

const CURRENT_YEAR = new Date().getFullYear();

const MENTIONS_LEGALES_SECTIONS: AnchorSection[] = [
    { id: "copyright", label: "Copyright", icon: Copyright },
    { id: "editeur", label: "Éditeur", icon: UserRound },
    { id: "hebergement", label: "Hébergement", icon: Server },
    { id: "propriete-intellectuelle", label: "Propriété intellectuelle", icon: ShieldCheck },
    { id: "licence-donnees", label: "Licence des données", icon: Database },
    { id: "donnees-personnelles", label: "Données personnelles", icon: Lock },
    { id: "responsabilite", label: "Responsabilité", icon: Scale },
];

export default function MentionsLegalesClient() {
    return (
        <AnchorLayout
            sections={MENTIONS_LEGALES_SECTIONS}
            navLabel="Sommaire"
            header={
                <div className="mb-8 border-b border-main pb-6 flex flex-col gap-4">
                    <PageHeaderLib
                        title="Mentions légales"
                        subtitle="Éditeur, hébergement, propriété intellectuelle, licence des données et gestion des données personnelles."
                    />
                </div>
            }
        >
            <div className="flex flex-col gap-10">

                {/* COPYRIGHT */}
                <AnchorSectionBlockLib id="copyright" title="Copyright" icon={Copyright} cols={1}>
                    <div className="flex flex-col gap-3">
                        <p>
                            © {CURRENT_YEAR} Députédex. Le code source du site est disponible sous licence
                            libre (voir « Propriété intellectuelle » ci-dessous). Sauf mention contraire,
                            le nom « Députédex », son logo, son identité visuelle et les contenus
                            éditoriaux qui ne relèvent pas du code restent la propriété de leurs auteurs
                            et ne peuvent être reproduits sans autorisation préalable.
                        </p>
                        <p className="text-subtitle-accent">
                            Les données parlementaires affichées ne sont pas concernées par ce copyright :
                            voir la section « Licence des données » ci-dessous.
                        </p>
                    </div>
                </AnchorSectionBlockLib>

                {/* EDITEUR */}
                <AnchorSectionBlockLib
                    id="editeur"
                    title="Éditeur du site"
                    description="Projet personnel"
                    icon={UserRound}
                    cols={2}
                >
                    <div className="border border-main bg-surface-1 p-4 rounded-lg flex flex-col gap-2">
                        <div className="font-semibold">Éditeur du site</div>
                        <p className="text-sm text-subtitle-accent">
                            Députédex est édité à titre non professionnel par Ottman BECUWE et Souheil NAOUEL.
                        </p>
                        <p className="text-sm text-subtitle-accent">
                            Directeur de la publication : Ottman BECUWE.
                        </p>
                    </div>

                    <div className="border border-main bg-surface-1 p-4 rounded-lg flex flex-col gap-2">
                        <div className="font-semibold">Contact &amp; anonymat</div>
                        <p className="text-sm text-subtitle-accent">
                            Contact :{" "}
                            <a
                                href="mailto:contact@ottmanbecuwe.com"
                                className="text-accent hover:underline"
                            >
                                contact@ottmanbecuwe.com
                            </a>
                        </p>
                    </div>
                </AnchorSectionBlockLib>

                {/* HEBERGEMENT */}
                <AnchorSectionBlockLib id="hebergement" title="Hébergement" icon={Server} cols={1}>
                    <div className="border border-main bg-surface-1 p-4 rounded-lg flex flex-col gap-2 max-w-md">
                        <div className="font-semibold">OVHcloud (OVH SAS)</div>
                        <p className="text-sm text-subtitle-accent">
                            2 rue Kellermann, 59100 Roubaix, France
                        </p>
                        <p className="text-sm text-subtitle-accent">
                            Téléphone : 09 72 10 10 07 (numéro non surtaxé, également joignable au 1007
                            depuis la France).
                        </p>
                        <a
                            href="https://www.ovhcloud.com/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-accent hover:underline text-sm"
                        >
                            ovhcloud.com
                        </a>
                    </div>
                </AnchorSectionBlockLib>

                {/* PROPRIETE INTELLECTUELLE */}
                <AnchorSectionBlockLib id="propriete-intellectuelle" title="Propriété intellectuelle" icon={ShieldCheck} cols={1}>
                    <div className="flex flex-col gap-3">
                        <p>
                            Le code source de Députédex (y compris sa librairie de composants
                            d’interface, à l’exception des composants adaptés de sources tierces) est
                            disponible sous licence{" "}
                            <a
                                href="https://github.com/Lanadk/deputydex/blob/main/LICENSE"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-accent hover:underline"
                            >
                                GNU AGPL-3.0
                            </a>
                            . Il peut être librement consulté, audité et réutilisé dans les conditions de
                            cette licence, qui impose notamment de republier le code source de toute
                            version modifiée déployée publiquement. Le détail du périmètre (ce qui est
                            couvert ou non) est précisé dans le fichier{" "}
                            <a
                                href="https://github.com/Lanadk/deputydex/blob/main/NOTICE.md"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-accent hover:underline"
                            >
                                NOTICE.md
                            </a>{" "}
                            du dépôt.
                        </p>
                        <p>
                            Cette licence de code ne porte que sur le droit d’auteur du code : elle ne
                            confère aucun droit sur la marque, le nom « Députédex » ni son logo. Les
                            marques, logos et le nom « Députédex » restent la propriété exclusive de
                            leurs auteurs et ne peuvent être utilisés — y compris par un site ou service
                            issu d’une réutilisation du code — sans accord préalable des auteurs.
                        </p>
                        <p>
                            La charte graphique et les contenus éditoriaux propres à Députédex qui ne
                            relèvent pas du code source (textes, visuels, illustrations) restent, sauf
                            mention contraire, la propriété exclusive de leurs auteurs : toute
                            reproduction, représentation ou réutilisation, totale ou partielle, en est
                            interdite sans autorisation préalable.
                        </p>
                    </div>
                </AnchorSectionBlockLib>

                {/* LICENCE DES DONNEES */}
                <AnchorSectionBlockLib
                    id="licence-donnees"
                    title="Licence des données"
                    description="Réutilisation des données publiques de l’Assemblée nationale"
                    icon={Database}
                    cols={1}
                >
                    <div className="flex flex-col gap-3">
                        <p>
                            Les données parlementaires affichées sur Députédex (députés, groupes,
                            mandats, scrutins, votes) proviennent de l’open data officiel de
                            l’Assemblée nationale, mis à disposition sous{" "}
                            <a
                                href="https://www.etalab.gouv.fr/licence-ouverte-open-licence/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-accent hover:underline"
                            >
                                Licence Ouverte / Open Licence
                            </a>. Elles restent librement réutilisables dans les conditions fixées par
                            cette licence, indépendamment du copyright applicable au site lui-même.
                        </p>
                        <p className="text-subtitle-accent">
                            Voir la page{" "}
                            <a href="/data-sources" className="text-accent hover:underline">
                                Sources de données
                            </a>{" "}
                            pour le détail des jeux de données utilisés.
                        </p>
                    </div>
                </AnchorSectionBlockLib>

                {/* DONNEES PERSONNELLES */}
                <AnchorSectionBlockLib id="donnees-personnelles" title="Données personnelles & cookies" icon={Lock} cols={2}>
                    <div className="border border-main bg-surface-1 p-4 rounded-lg flex flex-col gap-2">
                        <div className="font-semibold">Cookies &amp; traceurs</div>
                        <p className="text-sm text-subtitle-accent">
                            Députédex ne dépose aucun cookie de suivi ou de mesure d’audience et n’exploite
                            aucun outil de tracking publicitaire. Seules vos préférences d’affichage
                            sont mémorisées localement dans votre navigateur (stockage local) : le thème
                            choisi (clair, sombre ou accessible), le menu latéral ouvert ou replié sur
                            grand écran, le barème du score que vous avez personnalisé (le poids, en
                            pourcentage, donné à chaque thème) et, sur mobile, la date à laquelle vous
                            avez fermé la suggestion d’installer l’application, pour ne pas la reproposer
                            avant 5 jours. Rien n’est transmis à un serveur.
                        </p>
                    </div>

                    <div className="border border-main bg-surface-1 p-4 rounded-lg flex flex-col gap-2">
                        <div className="font-semibold">Données des député(e)s &amp; groupes</div>
                        <p className="text-sm text-subtitle-accent">
                            Les seules données à caractère personnel traitées par le site sont celles,
                            déjà publiques, relatives aux mandats des député(e)s de l’Assemblée nationale,
                            issues des sources listées ci-dessus.
                        </p>
                        <p className="text-sm text-subtitle-accent">
                            Ce traitement (identité, mandat, appartenance à un groupe politique) repose
                            sur l’intérêt légitime des éditeurs à assurer l’information et la transparence
                            de la vie parlementaire (article 6.1.f du RGPD), à partir de données déjà
                            rendues publiques par l’Assemblée nationale elle-même. Ces données sont
                            conservées le temps de leur pertinence informative, en cohérence avec leur
                            disponibilité dans les sources ouvertes citées ci-dessus, et ne font l’objet
                            d’aucune réutilisation à des fins commerciales ni d’aucune cession à des tiers.
                        </p>
                        <p className="text-sm text-subtitle-accent">
                            Toute personne concernée dispose, dans les conditions prévues par le RGPD,
                            d’un droit d’accès, de rectification et d’opposition sur les données la
                            concernant, qu’elle peut exercer auprès des éditeurs à l’adresse de contact
                            indiquée ci-dessus. Elle dispose également du droit d’introduire une
                            réclamation auprès de la Commission Nationale de l’Informatique et des
                            Libertés (CNIL).
                        </p>
                    </div>
                </AnchorSectionBlockLib>

                {/* RESPONSABILITE */}
                <AnchorSectionBlockLib id="responsabilite" title="Responsabilité" icon={Scale} cols={1}>
                    <div className="flex flex-col gap-3">
                        <p>
                            Députédex est un projet indépendant, développé à titre personnel, et n’est
                            affilié ni à l’Assemblée nationale ni à aucun parti ou groupe politique. Les
                            contenus sont fournis à titre informatif, sans garantie d’exhaustivité ou
                            d’absence d’erreur, et ne sauraient engager la responsabilité de leurs auteurs.
                        </p>
                        <p className="text-subtitle-accent">
                            En cas d’erreur constatée sur une donnée affichée, merci de la signaler via
                            l’adresse de contact indiquée ci-dessus.
                        </p>
                    </div>
                </AnchorSectionBlockLib>

            </div>
        </AnchorLayout>
    );
}
