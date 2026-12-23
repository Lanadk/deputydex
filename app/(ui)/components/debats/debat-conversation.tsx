"use client";

import React, { useState } from "react";
import { ButtonLib } from "@/app/(ui)/component-library/atoms/button/button-lib";
import { KpiCardLib } from "@/app/(ui)/component-library/molecules/cards/kpi-card/kpi-card-lib";
import { FilterPanelLib } from "@/app/(ui)/component-library/molecules/filter-panel/filter-panel-lib";
import { InputLib } from "@/app/(ui)/component-library/molecules/input/input-lib";
import { ProportionBarLib } from "@/app/(ui)/component-library/molecules/proportion-bar/proportion-bar-lib";
import { SelectLib } from "@/app/(ui)/component-library/molecules/select/select-lib";
import { ConversationParoles, nomSansCivilite } from "@/app/(ui)/components/debats/conversation-paroles";
import { getCanonicalGroupTheme, getGroupFullLabel } from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";
import { compter } from "@/app/_shared/utils/compter";
import { normalizeForSearch } from "@/app/_shared/utils/string";
import type { ParoleDTO } from "@/app/domains/debats/dto/debats.dto";

const TOUS = "tous";
const GOUVERNEMENT = "gouvernement";
/** Groupes détaillés dans la répartition ; les suivants sont réunis. */
const GROUPES_AFFICHES = 6;

const nomDe = (parole: ParoleDTO) => nomSansCivilite(parole.orateur).replace(/,.*$/, "");
const campDe = (parole: ParoleDTO) => (parole.gouvernement ? GOUVERNEMENT : parole.groupeCode);
const libelleCamp = (camp: string) => (camp === GOUVERNEMENT ? "Gouvernement" : getGroupFullLabel(camp));
const uniques = (valeurs: (string | null)[]) => [...new Set(valeurs.flatMap((v) => v ?? []))];
const options = (tous: string, valeurs: string[], libelle: (v: string) => string = (v) => v) =>
    [{ value: TOUS, label: tous }, ...valeurs.map((value) => ({ value, label: libelle(value) }))];

function repartition(paroles: ParoleDTO[]) {
    const comptes = new Map<string, number>();
    for (const camp of paroles.flatMap((p) => campDe(p) ?? [])) comptes.set(camp, (comptes.get(camp) ?? 0) + 1);
    const tries = [...comptes].sort((a, b) => b[1] - a[1]);
    const segments = tries.slice(0, GROUPES_AFFICHES).map(([camp, value]) => ({
        id: camp,
        label: libelleCamp(camp),
        value,
        color: camp === GOUVERNEMENT ? "var(--message-envoye)" : getCanonicalGroupTheme(camp).chart,
    }));
    const reste = tries.slice(GROUPES_AFFICHES).reduce((total, [, n]) => total + n, 0);
    return reste > 0 ? [...segments, { id: "autres", label: "Autres", value: reste, color: "var(--chart-5)" }] : segments;
}

/** Un débat : ses chiffres, ses filtres et la conversation. */
export function DebatConversation({ paroles }: Readonly<{ paroles: ParoleDTO[] }>) {
    const [mot, setMot] = useState("");
    const [chapitre, setChapitre] = useState(TOUS);
    const [camp, setCamp] = useState(TOUS);
    const [orateur, setOrateur] = useState(TOUS);

    const chapitres = uniques(paroles.map((p) => p.rubrique));
    const camps = uniques(paroles.map(campDe)).sort((a, b) => libelleCamp(a).localeCompare(libelleCamp(b), "fr"));
    const orateurs = uniques(paroles.map(nomDe)).sort((a, b) => a.localeCompare(b, "fr"));
    const aiguille = normalizeForSearch(mot);
    const retenues = paroles.filter((p) =>
        (chapitre === TOUS || p.rubrique === chapitre)
        && (camp === TOUS || campDe(p) === camp)
        && (orateur === TOUS || nomDe(p) === orateur));
    // Le mot cherché ne retire rien : il est surligné dans le fil.
    const trouvees = aiguille ? retenues.filter((p) => normalizeForSearch(p.texte).includes(aiguille)).length : null;
    const actifs = [chapitre, camp, orateur].filter((v) => v !== TOUS).length;
    const effacer = () => {
        setMot("");
        setChapitre(TOUS);
        setCamp(TOUS);
        setOrateur(TOUS);
    };

    return (
        <div className="debat">
            <div className="debat__chiffres">
                <KpiCardLib kpiValue={orateurs.length} kpiLabel={orateurs.length > 1 ? "orateurs" : "orateur"} />
                <KpiCardLib kpiValue={paroles.length} kpiLabel="prises de parole" />
                {chapitres.length > 1 && <KpiCardLib kpiValue={chapitres.length} kpiLabel="chapitres" />}
            </div>
            <ProportionBarLib segments={repartition(paroles)} ariaLabel="Prises de parole par groupe" />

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
                {compter(retenues.length, "intervention")} · députés à gauche, Gouvernement à droite
                {trouvees !== null && <strong>Mot trouvé dans {compter(trouvees, "intervention")}</strong>}
                {(actifs > 0 || mot) && <ButtonLib variant="tertiary" size="small" text="Tout effacer" onClick={effacer} />}
            </p>
            {retenues.length === 0
                ? <p className="expandable-card-list__empty">Aucune intervention ne correspond.</p>
                : <ConversationParoles key={`${chapitre}|${camp}|${orateur}`} paroles={retenues} recherche={mot} sansEntete />}
        </div>
    );
}
