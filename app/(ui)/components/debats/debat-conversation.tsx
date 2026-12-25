"use client";

import { IconeMethodologie } from "@/app/(ui)/components/methodologie/lien-comprendre";
import React, { useRef, useState } from "react";
import { Mic } from "lucide-react";
import { HeroPanelLib } from "@/app/(ui)/component-library/molecules/hero-panel/hero-panel-lib";
import { ButtonLib } from "@/app/(ui)/component-library/atoms/button/button-lib";
import { KpiCardLib } from "@/app/(ui)/component-library/molecules/cards/kpi-card/kpi-card-lib";
import { FilterPanelLib } from "@/app/(ui)/component-library/molecules/filter-panel/filter-panel-lib";
import { InputLib } from "@/app/(ui)/component-library/molecules/input/input-lib";
import { MatchNavigatorLib } from "@/app/(ui)/component-library/molecules/match-navigator/match-navigator-lib";
import { ProportionBarLib } from "@/app/(ui)/component-library/molecules/proportion-bar/proportion-bar-lib";
import { SelectLib } from "@/app/(ui)/component-library/molecules/select/select-lib";
import { ConversationParoles } from "@/app/(ui)/components/debats/conversation-paroles";
import { choix, TOUS } from "@/app/(ui)/components/debats/filtres-options";
import { getCanonicalGroupTheme, getGroupFullLabel } from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";
import { compter } from "@/app/_shared/utils/compter";
import {
    CAMP_GOUVERNEMENT, campsDe, compterParolesAvec, filtrerParoles, orateursDe, repartirParCamp, rubriquesDe,
} from "@/app/domains/debats/debat-paroles";
import type { ParoleDTO } from "@/app/domains/debats/dto/debats.dto";

/** Groupes détaillés dans la répartition ; les suivants sont réunis. */
const GROUPES_AFFICHES = 6;

const libelleCamp = (camp: string) => (camp === CAMP_GOUVERNEMENT ? "Gouvernement" : getGroupFullLabel(camp));
const options = (tous: string, valeurs: string[], libelle: (v: string) => string = (v) => v) =>
    [{ value: TOUS, label: tous }, ...valeurs.map((value) => ({ value, label: libelle(value) }))];

function segmentsParCamp(paroles: ParoleDTO[]) {
    const { camps, autres } = repartirParCamp(paroles, GROUPES_AFFICHES);
    const segments = camps.map(({ camp, total }) => ({
        id: camp,
        label: libelleCamp(camp),
        value: total,
        color: camp === CAMP_GOUVERNEMENT ? "var(--message-envoye)" : getCanonicalGroupTheme(camp).chart,
    }));
    return autres > 0 ? [...segments, { id: "autres", label: "Autres", value: autres, color: "var(--p1-steel-2)" }] : segments;
}

/** Un débat : ses chiffres, ses filtres et la conversation. */
export function DebatConversation({ titre, seance, paroles }: Readonly<{ titre: string; seance: string; paroles: ParoleDTO[] }>) {
    const [mot, setMot] = useState("");
    const fil = useRef<HTMLDivElement>(null);
    const [chapitre, setChapitre] = useState(TOUS);
    const [camp, setCamp] = useState(TOUS);
    const [orateur, setOrateur] = useState(TOUS);

    const chapitres = rubriquesDe(paroles);
    const camps = campsDe(paroles).sort((a, b) => libelleCamp(a).localeCompare(libelleCamp(b), "fr"));
    const orateurs = orateursDe(paroles);
    const retenues = filtrerParoles(paroles, {
        rubrique: choix(chapitre) || null, camp: choix(camp) || null, orateur: choix(orateur) || null,
    });
    // Le mot cherché ne retire rien : il est surligné dans le fil.
    const trouvees = compterParolesAvec(retenues, mot);
    const actifs = [chapitre, camp, orateur].filter((v) => v !== TOUS).length;
    const effacer = () => {
        setMot("");
        setChapitre(TOUS);
        setCamp(TOUS);
        setOrateur(TOUS);
    };

    return (
        <div className="debat">
            <HeroPanelLib eyebrow={seance} icon={Mic} title={titre} color="var(--chart-1)">
            <div className="debat__chiffres">
                <KpiCardLib kpiValue={orateurs.length} kpiLabel={orateurs.length > 1 ? "orateurs" : "orateur"} />
                <KpiCardLib kpiValue={paroles.length} kpiLabel="prises de parole" />
                {chapitres.length > 1 && <KpiCardLib kpiValue={chapitres.length} kpiLabel="chapitres" />}
            </div>
            <ProportionBarLib segments={segmentsParCamp(paroles)} ariaLabel="Prises de parole par groupe" />
            <div className="flex justify-end"><IconeMethodologie href="/methodologie#presence" /></div>
            </HeroPanelLib>

            <div className="debat__outils">
                <InputLib label="Chercher un mot" placeholder="retraites, logement…" value={mot} onChange={setMot} />
                <FilterPanelLib activeCount={actifs} onReset={effacer} resultLabel={`Voir ${compter(retenues.length, "intervention")}`}>
                    {chapitres.length > 1 && (
                        <SelectLib label="Chapitre" options={options("Tout le débat", chapitres)} value={chapitre} onChange={setChapitre} />
                    )}
                    <SelectLib label="Groupe" options={options("Tout le monde", camps, libelleCamp)} value={camp} onChange={setCamp} />
                    <SelectLib label="Orateur" options={options("Tous les orateurs", orateurs)} value={orateur} onChange={setOrateur} />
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
