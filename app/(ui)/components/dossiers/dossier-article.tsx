"use client";

import React from "react";
import Link from "next/link";
import { FolderOpen } from "lucide-react";
import { ActivityTracksLib, HeroPanelLib, JourneyLib, QuoteLib, type JourneyStep } from "lana-ui";
import { AssembleeLogo } from "@/app/(ui)/components/arena/assemblee-logo";
import { personneProps } from "@/app/(ui)/components/debats/orateur";
import { ACTIVITE_CATEGORIES, buildActivite } from "@/app/(ui)/components/dossiers/dossier-activite";
import { buildGroupes } from "@/app/(ui)/components/dossiers/dossier-groupes";
import { dossierAmendementsHref } from "@/app/(ui)/components/dossiers/dossier-href";
import { DossierParcours, PersonneLink, TexteLink } from "@/app/(ui)/components/dossiers/dossier-parcours";
import { compter } from "@/app/_shared/utils/compter";
import { formatJourCourtFr, formatJourLongFr } from "@/app/_shared/utils/date";
import { capitalizeFirst } from "@/app/_shared/utils/string";
import type { DossierDetailDTO, DossierJalonDTO, DossierParticipantDTO } from "@/app/contracts/api.types";

const PARTICIPANTS_VISIBLES = 8;
const TONE_COLORS: Record<DossierDetailDTO["etatAvancement"]["ton"], string> = { succes: "var(--ui-success)", echec: "var(--ui-danger)", neutre: "var(--accent)" };
const STATES: Record<DossierJalonDTO["etat"], JourneyStep["state"]> = { fait: "done", en_cours: "current", a_venir: "upcoming" };
const TONES: Record<DossierJalonDTO["ton"], JourneyStep["tone"]> = { succes: "success", echec: "danger", neutre: "neutral" };
const LANES = [{ id: "assemblee", label: "Assemblée" }, { id: "senat", label: "Sénat" }, { id: "commun", label: "Autres étapes" }];

function Part({ title, hint, children }: Readonly<{ title: string; hint?: string; children: React.ReactNode }>) {
    return (
        <section className="dossier-page__partie">
            <h2>{title}</h2>
            {hint && <p className="dossier-page__aide">{hint}</p>}
            {children}
        </section>
    );
}

function participation({ amendements, amendementsAdoptes, prisesDeParole }: DossierParticipantDTO): string {
    return [
        amendements > 0 && `${compter(amendements, "amendement")}${amendementsAdoptes > 0 ? `, dont ${compter(amendementsAdoptes, "adopté")}` : ""}`,
        prisesDeParole > 0 && compter(prisesDeParole, "prise de parole", "prises de parole"),
    ].filter(Boolean).join(" · ");
}

function Participants({ dossier }: Readonly<{ dossier: DossierDetailDTO }>) {
    const { participants, totalParticipants, legislature } = dossier;
    const renderPerson = (participant: DossierParticipantDTO) => (
        <li key={participant.uid}>
            <PersonneLink personne={participant} legislature={legislature} />
            <p>{[participant.roles.join(", "), participation(participant)].filter(Boolean).join(" · ")}</p>
        </li>
    );
    const hidden = participants.slice(PARTICIPANTS_VISIBLES);
    return (
        <Part
            title="Qui y a travaillé"
            hint={totalParticipants > participants.length ? `Les ${participants.length} plus actifs, sur ${compter(totalParticipants, "personne")}.` : `${compter(totalParticipants, "personne")}, les plus actives d'abord.`}
        >
            <ul className="dossier-page__participants">{participants.slice(0, PARTICIPANTS_VISIBLES).map(renderPerson)}</ul>
            {hidden.length > 0 && (
                <details className="dossier-page__suite">
                    <summary>Voir {compter(hidden.length, "autre personne", "autres personnes")}</summary>
                    <ul className="dossier-page__participants">{hidden.map(renderPerson)}</ul>
                </details>
            )}
        </Part>
    );
}

function Pourquoi({ dossier }: Readonly<{ dossier: DossierDetailDTO }>) {
    const { presentation, textes, jalons } = dossier;
    const [initial] = textes;
    if (presentation) {
        const { auteur, extrait, role, debatId, legislature, jour } = presentation;
        const { avatarSrc } = personneProps(auteur);
        return (
            <Part title="Pourquoi ce texte" hint="Expliqué à l'ouverture du débat dans l'hémicycle.">
                <QuoteLib
                    author={auteur.nom}
                    avatarSrc={avatarSrc}
                    source={<>{role}, le {formatJourLongFr(jour)}. <Link href={`/debats/seance/${legislature}/${debatId}`}>Lire la suite du débat</Link></>}
                >
                    {extrait}
                </QuoteLib>
            </Part>
        );
    }
    // Un rapport d'information n'a pas de lecture : il n'a pas à justifier un texte.
    return initial?.url && jalons.length > 0 ? (
        <Part title="Pourquoi ce texte">
            <p>Ses auteurs s&apos;en expliquent au début du texte officiel : <TexteLink texte={initial} /></p>
        </Part>
    ) : null;
}

/** La page d'un dossier. Composant client : une page serveur ne peut pas passer d'icône à `lana-ui`. */
export function DossierArticle({ dossier }: Readonly<{ dossier: DossierDetailDTO }>) {
    const { uid, legislature, titre, procedure, commission, etatAvancement: etat, jalons, enDeuxChambres, groupes, textes, participants, evenements } = dossier;
    const activite = buildActivite(dossier);

    return (
        <article className="dossier-page">
            <HeroPanelLib
                eyebrow={[procedure ?? "Dossier législatif", `${legislature}e législature`].join(" · ")}
                icon={FolderOpen}
                title={capitalizeFirst(titre)}
                color={TONE_COLORS[etat.ton]}
            >
                <p className="dossier-page__etat">
                    <strong>{etat.libelle}</strong>{etat.date && ` le ${formatJourLongFr(etat.date)}`}. {etat.detail}
                </p>
                {commission && <p className="dossier-page__aide">Examiné par la {commission.charAt(0).toLowerCase()}{commission.slice(1)}.</p>}
                <div className="dossier-page__officiel">
                    <a href={dossier.lienAN} target="_blank" rel="noopener noreferrer" className="btn-lib btn-lib--secondary btn-lib--medium">
                        <AssembleeLogo className="dossier-page__logo" />
                        Voir sur le site de l&apos;Assemblée ↗
                    </a>
                    {dossier.lienSenat && (
                        <a href={dossier.lienSenat} target="_blank" rel="noopener noreferrer" className="btn-lib btn-lib--secondary btn-lib--medium">Voir sur le site du Sénat ↗</a>
                    )}
                </div>
            </HeroPanelLib>

            {jalons.length > 0 && (
                <JourneyLib
                    ariaLabel="Où en est le texte"
                    lanes={enDeuxChambres ? LANES : undefined}
                    steps={jalons.map(({ id, label, detail, etat: state, ton, chambre }) => ({
                        id, label, detail: detail ?? undefined, state: STATES[state], tone: TONES[ton], lane: chambre ?? "commun",
                    }))}
                />
            )}

            <Pourquoi dossier={dossier} />

            {activite && (
                <Part title="L'activité sur ce dossier" hint="Chaque ligne a sa propre échelle : comparez les dates, pas les hauteurs.">
                    <ActivityTracksLib ariaLabel="Activité dans le temps" categories={ACTIVITE_CATEGORIES} {...activite} />
                </Part>
            )}

            <div className="dossier-page__corps">
                <Part title="Le parcours, étape par étape">
                    {evenements.length > 0 ? <DossierParcours dossier={dossier} /> : <p>L&apos;Assemblée nationale n&apos;a encore publié aucune étape datée.</p>}
                </Part>
                <aside className="dossier-page__cote">
                    {participants.length > 0 && <Participants dossier={dossier} />}
                    {groupes.length > 0 && (
                        <Part title="Amendements par groupe" hint="Déposés par ses députés, puis adoptés.">
                            <ul className="dossier-page__lignes">
                                {buildGroupes(groupes).map(({ label, code, deposes, adoptes }) => (
                                    <li key={label}>
                                        {code ? <Link href={dossierAmendementsHref(uid, legislature, { groupe: code })}>{label}</Link> : <b>{label}</b>}
                                        <span>{deposes.toLocaleString("fr-FR")}, {adoptes > 0 ? `dont ${compter(adoptes, "adopté")}` : "aucun adopté"}</span>
                                    </li>
                                ))}
                            </ul>
                        </Part>
                    )}
                    {textes.length > 0 && (
                        <Part title="Les textes" hint="Chaque version et chaque rapport, dans l'ordre.">
                            <ul className="dossier-page__lignes">
                                {textes.map((texte) => (
                                    <li key={texte.uid}><TexteLink texte={texte} />{texte.date && <span>{formatJourCourtFr(texte.date)}</span>}</li>
                                ))}
                            </ul>
                        </Part>
                    )}
                </aside>
            </div>
        </article>
    );
}
