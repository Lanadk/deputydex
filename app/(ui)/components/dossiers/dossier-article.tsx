"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { FolderOpen } from "lucide-react";
import { BarTableLib, HeroPanelLib, JourneyLib, QuoteLib, type JourneyStep } from "lana-ui";
import { AssembleeLogo } from "@/app/(ui)/components/arena/assemblee-logo";
import { personneProps } from "@/app/(ui)/components/debats/orateur";
import { buildGroupes } from "@/app/(ui)/components/dossiers/dossier-groupes";
import { dossierOngletHref } from "@/app/(ui)/components/dossiers/dossier-href";
import { DOSSIER_STATUT_COLORS } from "@/app/(ui)/components/dossiers/dossier-options";
import { DossierOnglets } from "@/app/(ui)/components/dossiers/dossier-onglets";
import { DossierParcours, PersonneLink, TexteLink } from "@/app/(ui)/components/dossiers/dossier-parcours";
import { buildTravail, buildTravailColumns } from "@/app/(ui)/components/dossiers/dossier-travail";
import { compter } from "@/app/_shared/utils/compter";
import { formatJourCourtFr, formatJourLongFr } from "@/app/_shared/utils/date";
import { capitalizeFirst } from "@/app/_shared/utils/string";
import type { DossierDetailDTO, DossierJalonDTO, DossierParticipantDTO } from "@/app/contracts/api.types";

const PARTICIPANTS_VISIBLES = 8;
const STATES: Record<DossierJalonDTO["etat"], JourneyStep["state"]> = { fait: "done", en_cours: "current", a_venir: "upcoming" };
const TONES: Record<DossierJalonDTO["ton"], JourneyStep["tone"]> = { succes: "success", attention: "warning", echec: "danger", neutre: "neutral" };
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
    // L'API les place en tête : la phrase d'aide le dit.
    const hasRapporteur = participants.some(({ roles }) => roles.some((role) => role.startsWith("Rapporteur")));
    const order = hasRapporteur ? "les rapporteurs d'abord, puis les plus actifs" : "les plus actifs d'abord";
    return (
        <Part
            title="Qui y a travaillé"
            hint={`${compter(totalParticipants, "personne")}, ${order}.${totalParticipants > participants.length ? ` La liste en montre ${participants.length}.` : ""}`}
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

/** Pourquoi le texte existe, ce qui s'y est fait et qui y a travaillé. */
function Resume({ dossier }: Readonly<{ dossier: DossierDetailDTO }>) {
    const { uid, groupes, textes, participants, evenements } = dossier;
    const travail = buildTravail(dossier);
    const scrutins = travail.reduce((sum, row) => sum + (row.values.votes?.value ?? 0), 0);
    return (
        <>
            <Pourquoi dossier={dossier} />

            {travail.length > 0 && (
                <Part title="Le travail des députés, en chiffres" hint="Combien de fois les députés ont proposé un changement, pris la parole et voté, à chaque passage à l'Assemblée.">
                    <BarTableLib
                        ariaLabel="Travail des députés à chaque étape"
                        rowHeader="Étape"
                        totalLabel={travail.length > 1 ? "Total" : undefined}
                        columns={buildTravailColumns(dossier.uid)}
                        linkAs={Link}
                        rows={travail}
                    />
                    {scrutins > 1 && (
                        <p className="dossier-page__aide">
                            Un scrutin public est un vote où l&apos;on sait qui a voté quoi. Il y a eu ici{" "}
                            {scrutins.toLocaleString("fr-FR")} scrutins différents, sur des amendements, des articles, des motions ou le texte
                            entier. Les votes à main levée ne sont pas comptés.
                        </p>
                    )}
                    {travail.some((row) => !row.values.paroles) && (
                        <p className="dossier-page__aide">Un tiret : rien à compter, ou une information que nous n&apos;avons pas, comme les débats et les votes en commission.</p>
                    )}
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
                                {buildGroupes(groupes).map(({ label, color, code, deposes, adoptes }, _, [largest]) => (
                                    <li
                                        key={label}
                                        className="dossier-page__groupe"
                                        style={{ "--groupe-color": color, "--groupe-part": deposes / (largest?.deposes ?? deposes) } as React.CSSProperties}
                                    >
                                        {code ? <Link href={dossierOngletHref(uid, "amendements", { groupe: code })}>{label}</Link> : <b>{label}</b>}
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
        </>
    );
}

/** La page d'un dossier. Composant client : une page serveur ne peut pas passer d'icône à `lana-ui`. */
export function DossierArticle({ dossier }: Readonly<{ dossier: DossierDetailDTO }>) {
    const { legislature, titre, procedure, commission, etatAvancement: etat, jalons, enDeuxChambres } = dossier;
    const resume = <Resume dossier={dossier} />;

    return (
        <article className="dossier-page">
            <HeroPanelLib
                eyebrow={[procedure ?? "Dossier législatif", `${legislature}e législature`].join(" · ")}
                icon={FolderOpen}
                title={capitalizeFirst(titre)}
                color={DOSSIER_STATUT_COLORS[etat.statut]}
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

            {/* L'onglet se lit dans l'adresse, inconnue du serveur : il rend le résumé. */}
            <Suspense fallback={resume}><DossierOnglets dossier={dossier} resume={resume} /></Suspense>
        </article>
    );
}
