"use client";

import React from "react";
import { BaseLayoutLib, PageHeaderLib, SkeletonCardsLib } from "lana-ui";
import { useEffacerAuChangement } from "@/app/(ui)/_shared/hook/use-url-filtres";
import { AmendementsListe } from "@/app/(ui)/components/amendements/amendements-liste";
import { useLegislature } from "@/app/(ui)/providers/legislature-provider";

export default function AmendementsPageClient() {
    const { legislature } = useLegislature();
    useEffacerAuChangement(legislature?.number, ["dossier", "depute", "groupe", "du", "au", "page"]);

    return (
        <BaseLayoutLib>
            <div className="mb-4 border-b border-main pb-2 sm:mb-8 sm:pb-6">
                <PageHeaderLib
                    collapsible
                    title="Amendements"
                    subtitle="Les modifications proposées aux textes de loi : qui les dépose, pourquoi, et ce qu'elles deviennent."
                />
            </div>
            {legislature ? <AmendementsListe key={legislature.number} legislature={legislature.number} /> : <SkeletonCardsLib count={4} />}
        </BaseLayoutLib>
    );
}
