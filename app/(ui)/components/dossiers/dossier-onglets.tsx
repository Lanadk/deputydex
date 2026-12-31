"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { tabPanelProps, TabsLib } from "lana-ui";
import { AmendementsListe } from "@/app/(ui)/components/amendements/amendements-liste";
import { DOSSIER_ONGLETS, ONGLET_PARAM, ONGLETS_ID, type DossierOnglet } from "@/app/(ui)/components/dossiers/dossier-href";
import { DossierDebats, DossierScrutins } from "@/app/(ui)/components/dossiers/dossier-listes";
import { LEGISLATURE_PARAM } from "@/app/_shared/legislature/legislature-link";
import type { DossierDetailDTO } from "@/app/contracts/api.types";

const LABELS: Record<DossierOnglet, string> = { resume: "Résumé", scrutins: "Scrutins", amendements: "Amendements", debats: "Débats" };
const ID_PREFIX = "dossier";

type Liste = Exclude<DossierOnglet, "resume">;

/** Change d'onglet ou de législature : les filtres de la liste quittée n'ont plus de sens. */
function openOnglet(onglet: DossierOnglet, legislature?: string) {
    const params = new URLSearchParams();
    if (onglet !== "resume") params.set(ONGLET_PARAM, onglet);
    if (legislature) params.set(LEGISLATURE_PARAM, legislature);
    window.history.replaceState(null, "", params.size > 0 ? `?${params}` : window.location.pathname);
}

function Contenu({ dossier, onglet, asked }: Readonly<{ dossier: DossierDetailDTO; onglet: Liste; asked: number }>) {
    const totaux = dossier.totaux.filter((total) => total[onglet] > 0);
    const legislature = (totaux.find((total) => total.legislature === asked) ?? totaux[0])?.legislature;
    if (!legislature) return null;
    return (
        <>
            {/* Un texte repris après une dissolution : les listes se lisent une législature à la fois. */}
            {totaux.length > 1 && (
                <TabsLib
                    variant="segmented"
                    ariaLabel="Législature"
                    idPrefix="dossier-legislature"
                    tabs={totaux.map((total) => ({ id: String(total.legislature), label: `${total.legislature}e législature`, badge: total[onglet].toLocaleString("fr-FR") }))}
                    activeId={String(legislature)}
                    onChange={(id) => openOnglet(onglet, id)}
                />
            )}
            <div {...(totaux.length > 1 ? tabPanelProps("dossier-legislature", String(legislature)) : {})} className="dossier-page__liste">
                {onglet === "scrutins" && <DossierScrutins key={legislature} dossier={dossier} legislature={legislature} />}
                {onglet === "amendements" && <AmendementsListe key={legislature} dossier={dossier.uid} legislature={legislature} />}
                {onglet === "debats" && <DossierDebats key={legislature} dossier={dossier} legislature={legislature} />}
            </div>
        </>
    );
}

/** Le résumé du dossier et ses listes. L'onglet est dans l'adresse : le lien se partage. */
export function DossierOnglets({ dossier, resume }: Readonly<{ dossier: DossierDetailDTO; resume: React.ReactNode }>) {
    const params = useSearchParams();
    const count = (onglet: Liste) => dossier.totaux.reduce((sum, total) => sum + total[onglet], 0);
    const available = DOSSIER_ONGLETS.filter((onglet) => onglet === "resume" || count(onglet) > 0);
    // Un lien peut demander un onglet que ce dossier n'a pas.
    const active = available.find((onglet) => onglet === params.get(ONGLET_PARAM)) ?? "resume";
    if (available.length === 1) return resume;

    return (
        <div id={ONGLETS_ID} className="dossier-page__onglets">
            <TabsLib
                ariaLabel="Contenu du dossier"
                idPrefix={ID_PREFIX}
                tabs={available.map((onglet) => ({ id: onglet, label: LABELS[onglet], badge: onglet === "resume" ? undefined : count(onglet).toLocaleString("fr-FR") }))}
                activeId={active}
                onChange={(id) => openOnglet(id as DossierOnglet)}
            />
            <div {...tabPanelProps(ID_PREFIX, active)} className="dossier-page__panneau">
                {active === "resume" ? resume : <Contenu dossier={dossier} onglet={active} asked={Number(params.get(LEGISLATURE_PARAM))} />}
            </div>
        </div>
    );
}
