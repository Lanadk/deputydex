import React from "react";
import Link from "next/link";
import { DatedListLib, PersonLib, ProportionBarLib, type DatedListItem } from "lana-ui";
import { personneProps } from "@/app/(ui)/components/debats/orateur";
import { dossierOngletHref } from "@/app/(ui)/components/dossiers/dossier-href";
import { withLegislature } from "@/app/_shared/legislature/legislature-link";
import { compter } from "@/app/_shared/utils/compter";
import { formatJourMoisFr } from "@/app/_shared/utils/date";
import type { DossierDetailDTO, DossierEvenementDTO, DossierPersonneDTO, DossierScrutinDTO, DossierTexteDTO } from "@/app/contracts/api.types";

/** Un budget a des dizaines de rapporteurs, et des dizaines de débats : le reste se déplie. */
const MAX_VISIBLE = 6;
const TONES: Record<DossierEvenementDTO["ton"], DatedListItem["tone"]> = { succes: "success", attention: "warning", echec: "danger", neutre: "accent" };

/** Les premiers, puis les autres derrière un bouton du navigateur. */
function Foldable({ items, className, more }: Readonly<{ items: React.ReactElement[]; className: string; more: (hidden: number) => string }>) {
    const hidden = items.slice(MAX_VISIBLE);
    return (
        <>
            <ul className={className}>{items.slice(0, MAX_VISIBLE)}</ul>
            {hidden.length > 0 && (
                <details className="dossier-page__suite">
                    <summary>{more(hidden.length)}</summary>
                    <ul className={className}>{hidden}</ul>
                </details>
            )}
        </>
    );
}

export function PersonneLink({ personne, legislature }: Readonly<{ personne: DossierPersonneDTO; legislature: number }>) {
    return <Link href={withLegislature(`/deputes/${personne.uid}`, legislature)}><PersonLib {...personneProps(personne)} /></Link>;
}

export function TexteLink({ texte }: Readonly<{ texte: DossierTexteDTO }>) {
    return texte.url ? <a href={texte.url} target="_blank" rel="noopener noreferrer">{texte.libelle} ↗</a> : <span>{texte.libelle}</span>;
}

function Vote({ scrutin }: Readonly<{ scrutin: DossierScrutinDTO }>) {
    return (
        <div className="dossier-page__vote">
            <ProportionBarLib
                ariaLabel="Répartition des votes"
                segments={[
                    { id: "pour", label: "Pour", value: scrutin.pour ?? 0, color: "var(--ui-success)" },
                    { id: "contre", label: "Contre", value: scrutin.contre ?? 0, color: "var(--ui-danger)" },
                    { id: "abstentions", label: "Abstentions", value: scrutin.abstentions ?? 0, color: "var(--text-muted)" },
                ]}
            />
            <Link href={`/scrutins/${scrutin.uid}`}>Qui a voté quoi</Link>
        </div>
    );
}

function Evenement({ evenement, dossier }: Readonly<{ evenement: DossierEvenementDTO; dossier: Pick<DossierDetailDTO, "uid" | "legislature"> }>) {
    const { personnes, textes, debats, scrutin, autresScrutins, amendements, lien } = evenement;
    const links = [
        ...amendements.map(({ instance, legislature, deposes, adoptes }) => (
            <li key={instance}>
                <Link href={dossierOngletHref(dossier.uid, "amendements", { instance, legislature })}>
                    {compter(deposes, "amendement")}{adoptes > 0 ? `, dont ${compter(adoptes, "adopté")}` : ", aucun adopté"}
                </Link>
            </li>
        )),
        ...textes.map((texte) => <li key={texte.uid}><TexteLink texte={texte} /></li>),
        ...(lien ? [<li key="lien"><a href={lien.url} target="_blank" rel="noopener noreferrer">{lien.label} ↗</a></li>] : []),
    ];
    return (
        <>
            {personnes.length > 0 && (
                <Foldable
                    className="dossier-page__personnes"
                    more={(hidden) => `Voir ${compter(hidden, "autre député", "autres députés")}`}
                    items={personnes.map((personne) => <li key={personne.uid}><PersonneLink personne={personne} legislature={dossier.legislature} /></li>)}
                />
            )}
            {scrutin && <Vote scrutin={scrutin} />}
            {links.length > 0 && <ul className="dossier-page__liens">{links}</ul>}
            {debats.length > 0 && (
                <Foldable
                    className="dossier-page__liens"
                    more={(hidden) => `Voir ${compter(hidden, "autre débat", "autres débats")}`}
                    items={debats.map((debat) => (
                        <li key={debat.id}>
                            <Link href={`/debats/seance/${debat.legislature}/${debat.id}`}>
                                Débat du {formatJourMoisFr(debat.jour)} : {compter(debat.prisesDeParole, "prise de parole", "prises de parole")}
                            </Link>
                        </li>
                    ))}
                />
            )}
            {autresScrutins > 0 && (
                <p className="dossier-page__aide">{compter(autresScrutins, "autre scrutin public", "autres scrutins publics")} sur ses articles et ses amendements. <Link href={dossierOngletHref(dossier.uid, "scrutins")}>Voir la liste</Link></p>
            )}
        </>
    );
}

/** Ce qui est arrivé au texte, du dépôt à aujourd'hui, avec un lien vers chaque chose. */
export function DossierParcours({ dossier }: Readonly<{ dossier: DossierDetailDTO }>) {
    return (
        <DatedListLib
            items={dossier.evenements.map((evenement, i, all) => ({
                id: evenement.id,
                date: evenement.date,
                title: evenement.titre,
                tone: TONES[evenement.ton],
                description: (
                    <>
                        {/* La lecture n'est écrite que quand elle change. */}
                        {dossier.enDeuxChambres && evenement.etape !== all[i - 1]?.etape && <span className="dossier-page__etape">{evenement.etape}</span>}
                        {evenement.description}
                    </>
                ),
                children: <Evenement evenement={evenement} dossier={dossier} />,
            }))}
        />
    );
}
