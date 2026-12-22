"use client";

import React, {useMemo} from "react";
import {useAsyncData} from "@/app/(ui)/_shared/hook/use-async-data";
import {ErrorStateLib} from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import {useLegislature} from "@/app/(ui)/providers/legislature-provider";
import {GroupCard} from "@/app/(ui)/components/groups/group-card";
import {PageHeaderLib} from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import type {FilterBarQuery} from "@/app/_shared/filtering/filter-bar.types";
import {applyFilterBarQueryClient} from "@/app/(ui)/component-library/molecules/filter-bar/filter-bar-lib.client-query";
import {GroupIntro, GroupIntroText} from "@/app/(ui)/components/groups/group-intro";
import {GroupResume} from "@/app/(ui)/components/groups/group-resume";
import {groupesGateway} from "@/app/(ui)/gateways/groupes/groupes.gateway";
import {GroupeCardDTO} from "@/app/domains/groupes/dto/groupe-card.dto";
import {getGroupCardTheme} from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";
import {effectifsDesGroupes} from "@/app/domains/groupes/groupes-effectifs";
import {listeGroupesTitle} from "@/app/_shared/seo/assemblee-titles";
import {BaseLayout} from "@/app/(ui)/component-library/template/base-layout/base-layout-lib";

const GROUPES_ORDER: FilterBarQuery = {orderBy: [{groupeCountMembers: "desc"}], where: {}};

export default function GroupesPageClient({total = null, totalLegislature = null}: {
    /** Groupes de la législature en cours (hors non-inscrits), lus côté serveur : annoncés dans le titre (HTML initial). */
    total?: number | null;
    totalLegislature?: number | null;
}) {
    const {legislature} = useLegislature();
    // null tant que la législature courante n'est pas chargée : aucune requête d'ici là.
    const legislatureNumber = legislature?.number ?? null;
    const groupesData = useAsyncData<GroupeCardDTO[]>(
        legislatureNumber === null ? null : () => groupesGateway.getGroupesCards(legislatureNumber),
        String(legislatureNumber)
    );
    const groupes = useMemo(() => groupesData.data ?? [], [groupesData.data]);
    // Le chiffre du serveur vaut pour la législature en cours ; sur une autre, il vient des groupes chargés.
    const meme = legislatureNumber === null || legislatureNumber === totalLegislature;
    const titre = listeGroupesTitle(meme ? total : groupesData.data ? effectifsDesGroupes(groupesData.data).groupes : null);

    const sortedGroupes = useMemo(
        () => applyFilterBarQueryClient(groupes, GROUPES_ORDER),
        [groupes]
    );

    return (
        <>
            <BaseLayout>
                <div className="mb-4 border-b border-main pb-2 sm:mb-8 sm:pb-6">
                    <PageHeaderLib
                        title={titre}
                        collapsible
                        collapsibleMore={<GroupIntroText/>}
                        subtitle="Explorez les groupes parlementaires de l'assemblée nationale, découvrez leurs membres, leurs présidents et leurs positions politiques.
                    Plongez dans l'univers des groupes parlementaires pour mieux comprendre la dynamique politique de l'Assemblée nationale."
                    />
                </div>

                <div className="flex flex-col gap-4 sm:gap-6 w-full mx-auto">
                    {/* Téléphone : « Groupes actifs » sur une ligne, l'intro est sous « En savoir plus ». */}
                    <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-[2fr_1fr]">
                        <div className="hidden sm:block">
                            <GroupIntro/>
                        </div>
                        <GroupResume
                            legislature={legislatureNumber}
                            activeGroupsCount={groupes.length - 1} // on ne compte pas les NI donc -1
                        />
                    </div>

                    {groupesData.error && (
                        <ErrorStateLib
                            className="mt-5"
                            message="Impossible de charger les groupes parlementaires pour le moment."
                            onRetry={groupesData.retry}
                        />
                    )}

                    <div className="relative z-0 grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 sm:mt-5">
                        {sortedGroupes.map((groupe) => {
                            const theme = getGroupCardTheme(groupe.groupeCode);

                            return (
                                <div key={groupe.groupeId}>
                                    <GroupCard
                                        code={groupe.groupeCode}
                                        libelle={groupe.groupeLabel}
                                        nbMembers={groupe.groupeCountMembers}
                                        president={groupe.groupePresidentFullName}
                                        sexPresidentType={groupe.groupeQualitySexLabel}
                                        position={groupe.groupePosition}
                                        image={groupe.groupeImg}
                                        href={groupe.groupeHref}
                                        theme={theme}
                                    />
                                </div>
                            );
                        })}
                    </div>
                </div>
            </BaseLayout>
        </>
    );
}
