"use client";

import React from "react";
import Link from "next/link";
import { FilePenLine } from "lucide-react";
import { CalloutLib, HeroPanelLib, LinkCardLib, PersonLib } from "lana-ui";
import { amendementIssueColor } from "@/app/(ui)/_shared/adapter/amendement-issue.adapter";
import { scrutinResultatColor } from "@/app/(ui)/_shared/adapter/scrutin-resultat.adapter";
import { AmendementCredits } from "@/app/(ui)/components/amendements/amendement-credits";
import { AmendementIssueBadge } from "@/app/(ui)/components/amendements/amendement-issue-badge";
import { amendementTitle, auteurLabel, INSTANCE_LABELS } from "@/app/(ui)/components/amendements/amendement-labels";
import { AmendementsLies } from "@/app/(ui)/components/amendements/amendements-lies";
import { AssembleeLogo } from "@/app/(ui)/components/arena/assemblee-logo";
import { ConversationParoles } from "@/app/(ui)/components/debats/conversation-paroles";
import { personneProps } from "@/app/(ui)/components/debats/orateur";
import { dossierHref } from "@/app/(ui)/components/dossiers/dossier-href";
import { useLegislature } from "@/app/(ui)/providers/legislature-provider";
import { withLegislature } from "@/app/_shared/legislature/legislature-link";
import { compter } from "@/app/_shared/utils/compter";
import { formatJourLongFr } from "@/app/_shared/utils/date";
import { capitalizeFirst } from "@/app/_shared/utils/string";
import type { AmendementAuteurDTO, AmendementDetailDTO, AmendementScrutinDTO } from "@/app/contracts/api.types";

function Part({ title, hint, children }: Readonly<{ title: string; hint?: string; children: React.ReactNode }>) {
    return (
        <section className="amendement-page__partie">
            <h2>{title}</h2>
            {hint && <p className="amendement-page__aide">{hint}</p>}
            {children}
        </section>
    );
}

/** Texte de la source. L'API n'y laisse que des balises de mise en forme. */
function SourceText({ html }: Readonly<{ html: string }>) {
    return <div className="amendement-texte" dangerouslySetInnerHTML={{ __html: html }} />;
}

function Auteur({ auteur, legislature }: Readonly<{ auteur: AmendementAuteurDTO; legislature: number }>) {
    const person = <PersonLib {...personneProps({ ...auteur, nom: auteurLabel(auteur) })} />;
    return auteur.uid ? <Link href={withLegislature(`/deputes/${auteur.uid}`, legislature)} className="question-page__auteur">{person}</Link> : person;
}

function Facts({ amendement }: Readonly<{ amendement: AmendementDetailDTO }>) {
    const { article, alinea, instance, organe, dateDepot, dateSort, texte } = amendement;
    const facts: [label: string, value: string | null][] = [
        ["Texte visé", texte && texte.libelle],
        ["Porte sur", article && (alinea ? `${article}, alinéa ${alinea}` : article)],
        ["Examen", instance === "commission" && organe ? organe : INSTANCE_LABELS[instance]],
        ["Déposé le", dateDepot && formatJourLongFr(dateDepot)],
        ["Examiné le", dateSort && formatJourLongFr(dateSort)],
    ];
    return (
        <dl className="question-page__faits">
            {facts.map(([label, value]) => value && <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
    );
}

function Vote({ scrutin }: Readonly<{ scrutin: AmendementScrutinDTO }>) {
    const { pour, contre, abstentions } = scrutin;
    return (
        <LinkCardLib
            linkAs={Link}
            href={`/scrutins/${scrutin.uid}`}
            color={scrutinResultatColor(scrutin.isAdopte)}
            title={`${scrutin.isAdopte ? "Adopté" : "Rejeté"} : ${pour ?? "—"} pour, ${contre ?? "—"} contre`}
            subtitle={[
                `Scrutin n° ${scrutin.numero ?? "—"}`,
                scrutin.date && formatJourLongFr(scrutin.date),
                abstentions !== null && compter(abstentions, "abstention"),
            ].filter(Boolean).join(" · ")}
            description={scrutin.surIdentique ? "Voté en une fois avec les amendements identiques." : undefined}
            action="Qui a voté quoi"
        />
    );
}

function Cosignataires({ cosignataires, legislature }: Readonly<Pick<AmendementDetailDTO, "cosignataires" | "legislature">>) {
    return (
        <Part title={compter(cosignataires.length, "cosignataire")} hint="Les députés qui soutiennent l'amendement avec son auteur.">
            <ul className="amendement-page__cosignataires">
                {cosignataires.map((cosignataire) => (
                    <li key={cosignataire.uid}>
                        <Link href={withLegislature(`/deputes/${cosignataire.uid}`, legislature)}><PersonLib {...personneProps(cosignataire)} /></Link>
                    </li>
                ))}
            </ul>
        </Part>
    );
}

/** La page d'un amendement. Composant client : une page serveur ne peut pas passer d'icône à `lana-ui`. */
export function AmendementArticle({ amendement }: Readonly<{ amendement: AmendementDetailDTO }>) {
    const { auteur, issue, dossier, credits, cosignataires, parent, sousAmendements, identiques, scrutins, discussions } = amendement;
    const { legislatures } = useLegislature();
    const isOver = Boolean(legislatures.find(({ number }) => number === amendement.legislature)?.endDate);
    const { motifIrrecevabilite: motif, dispositifHtml, exposeHtml } = amendement;

    return (
        <article className="question-page amendement-page">
            <HeroPanelLib
                eyebrow={`${INSTANCE_LABELS[amendement.instance]} · ${amendement.legislature}e législature${isOver ? " (terminée)" : ""}`}
                icon={FilePenLine}
                title={amendementTitle(amendement)}
                color={amendementIssueColor(issue.code)}
            >
                <div className="amendement-page__issue">
                    <AmendementIssueBadge issue={issue} />
                    {dossier && (
                        <p>
                            <span className="amendement-page__dossier">Dossier législatif : </span>
                            <Link href={dossierHref(dossier.uid)}>
                                {dossier.titre ? capitalizeFirst(dossier.titre) : dossier.uid}
                            </Link>
                        </p>
                    )}
                </div>
                <div className="amendement-page__auteur">
                    {auteur && <Auteur auteur={auteur} legislature={amendement.legislature} />}
                    <a href={amendement.lienAN} target="_blank" rel="noopener noreferrer" className="btn-lib btn-lib--secondary btn-lib--medium">
                        <AssembleeLogo className="amendement-page__logo" />
                        Voir sur le site de l&apos;Assemblée ↗
                    </a>
                </div>
                <Facts amendement={amendement} />
            </HeroPanelLib>

            {motif && (
                <CalloutLib title={`Non discuté : ${motif.libelle.toLocaleLowerCase("fr")}`}>
                    {motif.explication ?? "L'amendement a été déclaré irrecevable pour ce motif."}
                </CalloutLib>
            )}
            {parent && (
                <Part title="Amendement modifié" hint="Un sous-amendement change un autre amendement, pas le texte lui-même.">
                    <AmendementsLies amendements={[parent]} />
                </Part>
            )}
            {dispositifHtml && <Part title="Dispositif" hint="Ce que l'amendement change dans le texte."><SourceText html={dispositifHtml} /></Part>}
            {credits && <Part title="Crédits" hint="Ce que l'amendement ajoute (+) ou retire (−) au budget."><AmendementCredits credits={credits} /></Part>}
            {exposeHtml && <Part title="Exposé sommaire" hint="Les raisons données par son auteur."><SourceText html={exposeHtml} /></Part>}
            {!dispositifHtml && !exposeHtml && !credits && (
                <p>L&apos;Assemblée nationale ne publie pas le texte de cet amendement dans ses données ouvertes.</p>
            )}

            {scrutins.length > 0 && (
                <Part title="Vote des députés">
                    {scrutins.map((scrutin) => <Vote key={scrutin.uid} scrutin={scrutin} />)}
                </Part>
            )}
            {discussions.map(({ debatId, legislature, jour, titre, paroles }) => (
                <Part key={debatId} title="Discussion en séance" hint={`Le ${formatJourLongFr(jour)}${titre ? `, « ${titre} »` : ""}.`}>
                    <ConversationParoles paroles={paroles} legislature={legislature} />
                    <Link href={`/debats/seance/${legislature}/${debatId}`}>Lire tout le débat</Link>
                </Part>
            ))}

            {sousAmendements.length > 0 && (
                <Part title={compter(sousAmendements.length, "sous-amendement")}><AmendementsLies amendements={sousAmendements} /></Part>
            )}
            {identiques.length > 0 && (
                <Part
                    title={compter(identiques.length, "amendement identique", "amendements identiques")}
                    hint="Le même changement, proposé par d'autres : ils sont discutés et votés ensemble."
                >
                    <AmendementsLies amendements={identiques} />
                </Part>
            )}
            {cosignataires.length > 0 && <Cosignataires cosignataires={cosignataires} legislature={amendement.legislature} />}
        </article>
    );
}
