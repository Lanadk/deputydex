"use client";

import { IconeMethodologie } from "@/app/(ui)/components/methodologie/lien-comprendre";
import { METHODOLOGIE_VISIBLE } from "@/app/(ui)/components/methodologie/visibilite";
import React, { useRef, useState } from "react";
import Link from "next/link";
import { Mic } from "lucide-react";
import {
    HeroPanelLib,
    ButtonLib,
    KpiCardLib,
    FilterPanelLib,
    InputLib,
    MatchNavigatorLib,
    ProportionBarLib,
    SelectLib,
} from "lana-ui";
import { ConversationParoles } from "@/app/(ui)/components/debats/conversation-paroles";
import { choix, TOUS } from "@/app/(ui)/components/debats/filtres-options";
import { libelleCamp, segmentsCamps } from "@/app/(ui)/components/debats/prises-de-parole/camps";
import { PrisesDeParolePanel, type PerimetreParole } from "@/app/(ui)/components/debats/prises-de-parole/prises-de-parole-panel";
import { dossierHref } from "@/app/(ui)/components/dossiers/dossier-href";
import { nomOrateur } from "@/app/domains/debats/orateur-nom";
import { prisesDeParoleDepuisEchange } from "@/app/domains/debats/prises-de-parole-echange";
import { compter } from "@/app/_shared/utils/compter";
import { capitalizeFirst } from "@/app/_shared/utils/string";
import {
    compterParolesAvec, CritèresParoles, filtrerParoles, orateursDe, repartirParCamp, rubriquesDe,
} from "@/app/domains/debats/debat-paroles";
import { choixDisponibles, criteresPourCamp, criteresPourChapitre, criteresPourOrateur } from "@/app/domains/debats/filtres-paroles";
import type { DebatDetailDTO, ParoleDTO } from "@/app/contracts/api.types";

/** Groupes détaillés dans la répartition ; les suivants sont réunis. */
const GROUPES_AFFICHES = 6;

const options = (tous: string, valeurs: string[], libelle: (v: string) => string = (v) => v) =>
    [{ value: TOUS, label: tous }, ...valeurs.map((value) => ({ value, label: libelle(value) }))];

/** Sans les statistiques de la base : la répartition des prises de parole chargées avec la page. */
function repartitionDesParoles(paroles: ParoleDTO[]) {
    const { camps } = repartirParCamp(paroles, Number.MAX_SAFE_INTEGER);
    return segmentsCamps(camps, (c) => c.total, GROUPES_AFFICHES);
}

/** Un débat : ses chiffres, ses filtres et la conversation. */
export function DebatConversation({ titre, seance, paroles, perimetres = [], dossiers = [] }: Readonly<{
    titre: string;
    seance: string;
    paroles: ParoleDTO[];
    /** Statistiques de la base ; sans elles, la répartition des paroles de la page. */
    perimetres?: PerimetreParole[];
    /** Dossiers législatifs débattus. */
    dossiers?: DebatDetailDTO["dossiers"];
}>) {
    const [mot, setMot] = useState("");
    const fil = useRef<HTMLDivElement>(null);
    const [chapitre, setChapitre] = useState(TOUS);
    const [camp, setCamp] = useState(TOUS);
    const [orateur, setOrateur] = useState(TOUS);

    const chapitres = rubriquesDe(paroles);
    const criteres = { rubrique: choix(chapitre) || null, camp: choix(camp) || null, orateur: choix(orateur) || null };
    const disponibles = choixDisponibles(paroles, criteres);
    const camps = disponibles.camps.sort((a, b) => libelleCamp(a).localeCompare(libelleCamp(b), "fr"));
    const orateurs = disponibles.orateurs;
    const retenues = filtrerParoles(paroles, criteres);
    const appliquer = (suivants: CritèresParoles) => {
        setChapitre(suivants.rubrique ?? TOUS);
        setCamp(suivants.camp ?? TOUS);
        setOrateur(suivants.orateur ?? TOUS);
    };
    const chiffresFiltres = perimetres.length > 0 && (criteres.camp !== null || criteres.orateur !== null);
    const orateursRetenus = orateursDe(retenues).length;
    // Le mot cherché ne retire rien : il est surligné dans le fil.
    const trouvees = compterParolesAvec(retenues, mot);
    const actifs = [chapitre, camp, orateur].filter((v) => v !== TOUS).length;
    const selection = {
        camp: choix(camp) || null,
        orateur: orateur === TOUS
            ? null
            : { nom: orateur, acteurUid: paroles.find((p) => nomOrateur(p.orateur) === orateur)?.acteurUid ?? null },
    };
    // La base ne découpe pas par chapitre : ses chiffres se calculent alors sur les paroles de la page.
    const perimetresAffiches = chapitre === TOUS || perimetres.length === 0
        ? perimetres
        : [{ id: "chapitre", label: chapitre, stats: prisesDeParoleDepuisEchange(filtrerParoles(paroles, { rubrique: chapitre, camp: null, orateur: null })) }];
    const effacer = () => {
        setMot("");
        setChapitre(TOUS);
        setCamp(TOUS);
        setOrateur(TOUS);
    };

    return (
        <div className="debat">
            <HeroPanelLib eyebrow={seance} icon={Mic} title={titre} color="var(--chart-1)">
            {dossiers.map(({ uid, titre: texte }) => (
                <p key={uid}>Dossier législatif : <Link href={dossierHref(uid)} className="underline underline-offset-4 font-semibold">{capitalizeFirst(texte)}</Link></p>
            ))}
            {/* Un groupe ou un orateur choisi : ses chiffres remplacent ceux du débat. */}
            {!chiffresFiltres && <div className="debat__chiffres">
                <KpiCardLib kpiValue={orateursRetenus} kpiLabel={orateursRetenus > 1 ? "orateurs" : "orateur"} />
                <KpiCardLib kpiValue={retenues.length} kpiLabel="prises de parole" />
                {chapitres.length > 1 && <KpiCardLib kpiValue={chapitres.length} kpiLabel="chapitres" />}
            </div>}
            {perimetresAffiches.length > 0
                ? <PrisesDeParolePanel perimetres={perimetresAffiches} selection={selection} />
                : <ProportionBarLib segments={repartitionDesParoles(paroles)} ariaLabel="Prises de parole par groupe" />}
            {METHODOLOGIE_VISIBLE && <div className="flex justify-end"><IconeMethodologie href="/methodologie#presence" /></div>}
            </HeroPanelLib>

            <div className="debat__outils">
                <InputLib label="Chercher un mot" placeholder="retraites, logement…" value={mot} onChange={setMot} />
                <FilterPanelLib activeCount={actifs} onReset={effacer} resultLabel={`Voir ${compter(retenues.length, "intervention")}`}>
                    {chapitres.length > 1 && (
                        <SelectLib label="Chapitre" options={options("Tout le débat", chapitres)} value={chapitre}
                            onChange={(v) => appliquer(criteresPourChapitre(paroles, criteres, choix(v) || null))} />
                    )}
                    <SelectLib label="Groupe" options={options("Tout le monde", camps, libelleCamp)} value={camp}
                        onChange={(v) => appliquer(criteresPourCamp(paroles, criteres, choix(v) || null))} />
                    <SelectLib label="Orateur" options={options("Tous les orateurs", orateurs)} value={orateur}
                        onChange={(v) => appliquer(criteresPourOrateur(paroles, criteres, choix(v) || null))} />
                </FilterPanelLib>
            </div>

            <p className="debat__compte" aria-live="polite">
                {compter(retenues.length, "intervention")} <span className="debat__legende">· députés à gauche, Gouvernement à droite</span>
                {trouvees !== null && <strong>Mot trouvé dans {compter(trouvees, "intervention")}</strong>}
                {(actifs > 0 || mot) && <ButtonLib variant="tertiary" size="small" text="Tout effacer" onClick={effacer} />}
            </p>
            {retenues.length === 0
                ? <p className="expandable-card-list__empty">Aucune intervention ne correspond.</p>
                : (
                    <div ref={fil}>
                        <ConversationParoles key={`${chapitre}|${camp}|${orateur}`} paroles={retenues} recherche={mot} sansEntete />
                    </div>
                )}
            <MatchNavigatorLib targetRef={fil} query={mot} />
        </div>
    );
}
