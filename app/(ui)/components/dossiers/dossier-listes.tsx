"use client";

import React from "react";
import Link from "next/link";
import { FilterPanelLib, LinkCardLib, SelectLib } from "lana-ui";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { useUrlFiltres } from "@/app/(ui)/_shared/hook/use-url-filtres";
import { DebatCard } from "@/app/(ui)/components/debats/debat-card";
import { choix, TOUS } from "@/app/(ui)/components/debats/filtres-options";
import { ListePaginee } from "@/app/(ui)/components/liste/liste-paginee";
import { PeriodeChamps } from "@/app/(ui)/components/liste/periode-champs";
import { formatVoix, ScrutinCard } from "@/app/(ui)/components/scrutins/scrutin-card";
import { OBJET_OPTIONS, RESULTAT_OPTIONS } from "@/app/(ui)/components/scrutins/scrutin-options";
import { debatsGateway } from "@/app/(ui)/gateways/debats/debats.gateway";
import { scrutinsGateway } from "@/app/(ui)/gateways/scrutins/scrutins.gateway";
import { formatJourLongFr } from "@/app/_shared/utils/date";
import type { DossierDetailDTO } from "@/app/contracts/api.types";

type Props = Readonly<{ dossier: DossierDetailDTO; legislature: number }>;

/** Les votes qui décident du texte : sans eux, la liste les noierait parmi les amendements. */
function VotesFinaux({ evenements }: Pick<DossierDetailDTO, "evenements">) {
    const finals = evenements.filter((evenement) => evenement.scrutin);
    if (finals.length === 0) return null;
    return (
        <section className="dossier-page__partie">
            <h2>{finals.length > 1 ? "Les votes sur le texte entier" : "Le vote sur le texte entier"}</h2>
            <ul className="dossier-page__finaux">
                {finals.map(({ id, titre, date, etape, ton, scrutin }) => scrutin && (
                    <li key={id}>
                        <LinkCardLib
                            linkAs={Link}
                            href={`/scrutins/${scrutin.uid}`}
                            color={ton === "echec" ? "var(--ui-danger)" : "var(--ui-success)"}
                            title={titre}
                            subtitle={`${etape.replace(/ AN$/, "")}, le ${formatJourLongFr(date)}`}
                            footer={formatVoix(scrutin)}
                            action="Voir le vote"
                        />
                    </li>
                ))}
            </ul>
        </section>
    );
}

export function DossierScrutins({ dossier, legislature }: Props) {
    const [read, write] = useUrlFiltres();
    const page = Number(read("page")) || 1;
    const resultat = read("resultat");
    const objet = read("objet");
    const du = read("du");
    const au = read("au");
    const active = [resultat, objet, du, au].filter(Boolean).length;
    const request = { portee: "tous", dossier: dossier.uid, resultat, objet, du, au, page: String(page) };
    const { data, loading, error, retry } = useAsyncData(
        () => scrutinsGateway.getScrutinsList(legislature, request),
        `${legislature}|${JSON.stringify(request)}`
    );
    return (
        <>
            {active === 0 && page === 1 && <VotesFinaux evenements={dossier.evenements} />}
            <section className="dossier-page__partie">
                <h2>Tous les scrutins</h2>
                <div className="debats-filtres">
                    <FilterPanelLib activeCount={active} onReset={() => write({ resultat: "", objet: "", du: "", au: "" })}>
                        <SelectLib label="Résultat" options={RESULTAT_OPTIONS} value={resultat || TOUS} onChange={(value) => write({ resultat: choix(value) })} />
                        <SelectLib label="Objet" options={OBJET_OPTIONS} value={objet || TOUS} onChange={(value) => write({ objet: choix(value) })} />
                        <PeriodeChamps label="Voté" du={du} au={au} onChange={write} />
                    </FilterPanelLib>
                </div>
                <ListePaginee result={data} loading={loading} error={error} retry={retry} page={page} onPage={(p) => write({ page: String(p) })} nom="scrutin">
                    {(scrutins) => <div className="flex flex-col gap-3">{scrutins.map((scrutin) => <ScrutinCard key={scrutin.uid} scrutin={scrutin} />)}</div>}
                </ListePaginee>
            </section>
        </>
    );
}

export function DossierDebats({ dossier, legislature }: Props) {
    const [read, write] = useUrlFiltres();
    const page = Number(read("page")) || 1;
    const { data, loading, error, retry } = useAsyncData(
        () => debatsGateway.getDebats(legislature, { q: "", genre: "", mois: "", groupe: "", depute: "", dossier: dossier.uid, page }),
        `${legislature}|${dossier.uid}|${page}`
    );
    return (
        <ListePaginee result={data} loading={loading} error={error} retry={retry} page={page} onPage={(p) => write({ page: String(p) })} nom="débat">
            {(debats) => <div className="flex flex-col gap-3">{debats.map((debat) => <DebatCard key={debat.id} debat={debat} legislature={legislature} datee />)}</div>}
        </ListePaginee>
    );
}
