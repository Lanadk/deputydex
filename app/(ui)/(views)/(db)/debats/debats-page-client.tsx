"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useLegislature } from "@/app/(ui)/providers/legislature-provider";
import { BaseLayout } from "@/app/(ui)/component-library/template/base-layout/base-layout-lib";
import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { AccordionLib } from "@/app/(ui)/component-library/molecules/accordion/accordion-lib";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { FilterPanelLib } from "@/app/(ui)/component-library/molecules/filter-panel/filter-panel-lib";
import { InputLib } from "@/app/(ui)/component-library/molecules/input/input-lib";
import { SelectLib } from "@/app/(ui)/component-library/molecules/select/select-lib";
import { SkeletonCardsLib } from "@/app/(ui)/component-library/molecules/skeleton-cards/skeleton-cards-lib";
import { TablePaginationLib } from "@/app/(ui)/component-library/molecules/table/components/table-pagination-lib";
import { DebatCard } from "@/app/(ui)/components/debats/debat-card";
import { QuestionCard } from "@/app/(ui)/components/debats/question-card";
import { ThemesQuestions } from "@/app/(ui)/(views)/(db)/debats/themes-questions";
import { DebatsVue, getDebatsVue } from "@/app/(ui)/(views)/(db)/debats/debats-vues";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { useUrlFiltres } from "@/app/(ui)/_shared/hook/use-url-filtres";
import { debatsGateway } from "@/app/(ui)/gateways/debats/debats.gateway";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { questionsGateway } from "@/app/(ui)/gateways/questions/questions.gateway";
import { getGroupFullLabel } from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";
import { compter } from "@/app/_shared/utils/compter";
import { capitalizeFirst } from "@/app/_shared/utils/string";
import type { PaginatedResult } from "@/app/_shared/pagination/paginated-result";
import type { DebatDTO } from "@/app/domains/debats/dto/debats.dto";
import type { LegislatureDTO } from "@/app/domains/legislatures/dto/legislature.dto";

const TOUS = "tous";
const GENRE_OPTIONS = [
    { value: TOUS, label: "Tout" },
    { value: "textes", label: "Textes et sujets débattus" },
    { value: "questions", label: "Séances de questions" },
];
const REPONSE_OPTIONS = [
    { value: TOUS, label: "Toutes" },
    { value: "avec", label: "Avec réponse" },
    { value: "sans", label: "Sans réponse" },
];
const SEARCH_DEBOUNCE_MS = 300;
const choix = (value: string) => (value === TOUS ? "" : value);

/** Recherche saisie ; retenue dans l'adresse après une pause dans la frappe. */
function useRecherche() {
    const [lire, ecrire] = useUrlFiltres();
    const q = lire("q");
    const [search, setSearch] = useState(q);
    useEffect(() => {
        if (search === q) return;
        const timer = setTimeout(() => ecrire({ q: search }), SEARCH_DEBOUNCE_MS);
        return () => clearTimeout(timer);
    }, [search, q, ecrire]);
    return { search, setSearch, q };
}

/** Du mois le plus récent de la législature à son premier. */
function moisDe({ startDate, endDate }: LegislatureDTO) {
    if (!startDate) return [];
    const fin = endDate ? new Date(endDate) : new Date();
    const debut = startDate.slice(0, 7);
    const mois: { value: string; label: string }[] = [];
    for (
        let d = new Date(Date.UTC(fin.getUTCFullYear(), fin.getUTCMonth(), 1));
        d.toISOString().slice(0, 7) >= debut;
        d.setUTCMonth(d.getUTCMonth() - 1)
    ) {
        const label = d.toLocaleDateString("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" });
        mois.push({ value: d.toISOString().slice(0, 7), label: capitalizeFirst(label) });
    }
    return mois;
}

function ListePaginee<T>({ result, loading, error, retry, page, onPage, nom, children }: Readonly<{
    result: PaginatedResult<T> | undefined;
    loading: boolean;
    error: boolean;
    retry: () => void;
    page: number;
    onPage: (page: number) => void;
    nom: string;
    children: (items: T[]) => React.ReactNode;
}>) {
    if (error) return <ErrorStateLib onRetry={retry} />;
    if (!result) return <SkeletonCardsLib count={4} />;
    return (
        <>
            <span className="expandable-card-list__count" aria-live="polite">{compter(result.total, nom)}</span>
            {result.items.length === 0 && <p className="expandable-card-list__empty">Rien ne correspond. Essaie d&apos;élargir les filtres.</p>}
            {loading ? <SkeletonCardsLib count={4} /> : children(result.items)}
            <TablePaginationLib
                page={page}
                pageCount={result.pageCount}
                total={result.total}
                loading={loading}
                onPrevAction={() => onPage(Math.max(1, page - 1))}
                onNextAction={() => onPage(Math.min(result.pageCount, page + 1))}
            />
        </>
    );
}

/** Les débats d'une page, réunis sous leur jour de séance (ils arrivent du plus récent au plus ancien). */
function ParJour({ debats, legislature }: Readonly<{ debats: DebatDTO[]; legislature: number }>) {
    const jours = [...new Set(debats.map((d) => d.jour))];
    return jours.map((jour) => (
        <section key={jour} className="debats-jour">
            <h2>
                {capitalizeFirst(new Date(`${jour}T00:00:00Z`).toLocaleDateString("fr-FR", {
                    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
                }))}
            </h2>
            {debats.filter((d) => d.jour === jour).map((debat) => (
                <DebatCard key={debat.id} debat={debat} legislature={legislature} />
            ))}
        </section>
    ));
}

function Seances({ legislature }: Readonly<{ legislature: LegislatureDTO }>) {
    const numero = legislature.number;
    const [lire, ecrire] = useUrlFiltres();
    const { search, setSearch, q } = useRecherche();
    const genre = lire("genre") || TOUS;
    const mois = lire("mois") || TOUS;
    const groupe = lire("groupe") || TOUS;
    const depute = lire("depute") || TOUS;
    const page = Number(lire("page")) || 1;
    const filtres = { q, genre: choix(genre), mois: choix(mois), groupe: choix(groupe), depute: choix(depute), page };
    const { data, loading, error, retry } = useAsyncData(
        () => debatsGateway.getDebats(numero, filtres),
        `${numero}|${JSON.stringify(filtres)}`
    );
    const { data: deputes } = useAsyncData(() => deputesGateway.getDeputesList(numero), String(numero));

    const groupeOptions = [
        { value: TOUS, label: "Tous les groupes" },
        ...[...new Set((deputes ?? []).flatMap((d) => d.groupeCode ?? []))]
            .map((code) => ({ value: code, label: getGroupFullLabel(code) }))
            .sort((a, b) => a.label.localeCompare(b.label, "fr")),
    ];
    const deputeOptions = [
        { value: TOUS, label: "Tous les députés" },
        ...[...(deputes ?? [])]
            .sort((a, b) => (a.nom ?? "").localeCompare(b.nom ?? "", "fr"))
            .map((d) => ({ value: d.uid, label: `${d.nom ?? ""} ${d.prenom ?? ""}`.trim() })),
    ];
    const actifs = [genre, mois, groupe, depute].filter((v) => v !== TOUS).length;
    const effacer = () => {
        setSearch("");
        ecrire({ q: "", genre: "", mois: "", groupe: "", depute: "" });
    };

    return (
        <div className="flex flex-col gap-3">
            <div className="debats-filtres">
                <InputLib label="Recherche" placeholder="budget, logement, santé…" value={search} onChange={setSearch} />
                <FilterPanelLib activeCount={actifs} onReset={effacer}>
                    <SelectLib
                        label="Mois"
                        options={[{ value: TOUS, label: "Toute la législature" }, ...moisDe(legislature)]}
                        value={mois}
                        onChange={(v) => ecrire({ mois: choix(v) })}
                    />
                    <SelectLib label="Député" options={deputeOptions} value={depute} onChange={(v) => ecrire({ depute: choix(v) })} />
                    <SelectLib label="Groupe" options={groupeOptions} value={groupe} onChange={(v) => ecrire({ groupe: choix(v) })} />
                    <SelectLib label="Afficher" options={GENRE_OPTIONS} value={genre} onChange={(v) => ecrire({ genre: choix(v) })} />
                </FilterPanelLib>
            </div>
            <ListePaginee result={data} loading={loading} error={error} retry={retry} page={page} onPage={(p) => ecrire({ page: String(p) })} nom="débat">
                {(debats) => <ParJour debats={debats} legislature={numero} />}
            </ListePaginee>
        </div>
    );
}

function Questions({ legislature, type, theme }: Readonly<{ legislature: number; type: string; theme: string }>) {
    const [lire, ecrire] = useUrlFiltres();
    const { search, setSearch, q } = useRecherche();
    const groupe = lire("groupe") || TOUS;
    const reponse = lire("reponse") || TOUS;
    const page = Number(lire("page")) || 1;
    const filtres = { q, type, theme, groupe: choix(groupe), reponse: choix(reponse), page };
    const { data, loading, error, retry } = useAsyncData(
        () => questionsGateway.getQuestionsListe(legislature, filtres),
        `${legislature}|${JSON.stringify(filtres)}`
    );
    // Choix du filtre de groupe : ceux des députés sur la législature.
    const { data: ensemble } = useAsyncData(() => questionsGateway.getQuestions(legislature), String(legislature));
    const groupeOptions = [
        { value: TOUS, label: "Tous les groupes" },
        ...[...new Set((ensemble?.deputes ?? []).flatMap((d) => d.groupeCode ?? []))]
            .map((code) => ({ value: code, label: getGroupFullLabel(code) }))
            .sort((a, b) => a.label.localeCompare(b.label, "fr")),
    ];
    const actifs = [groupe, reponse].filter((v) => v !== TOUS).length;
    const effacer = () => {
        setSearch("");
        ecrire({ q: "", groupe: "", reponse: "" });
    };

    return (
        <div className="flex flex-col gap-3">
            <div className="debats-filtres">
                <InputLib label="Recherche" placeholder="Un sujet ou un nom" value={search} onChange={setSearch} />
                <FilterPanelLib activeCount={actifs} onReset={effacer}>
                    <SelectLib label="Groupe du député" options={groupeOptions} value={groupe} onChange={(v) => ecrire({ groupe: choix(v) })} />
                    <SelectLib label="Réponse" options={REPONSE_OPTIONS} value={reponse} onChange={(v) => ecrire({ reponse: choix(v) })} />
                </FilterPanelLib>
            </div>
            <ListePaginee result={data} loading={loading} error={error} retry={retry} page={page} onPage={(p) => ecrire({ page: String(p) })} nom="question">
                {(questions) => (
                    <div className="flex flex-col gap-3">
                        {questions.map((question) => <QuestionCard key={question.uid} question={question} />)}
                    </div>
                )}
            </ListePaginee>
        </div>
    );
}

function Explications({ vue }: Readonly<{ vue: DebatsVue }>) {
    return (
        <AccordionLib
            items={[{
                id: "explications",
                title: "Comment ça marche ?",
                content: <div className="flex flex-col gap-2 text-sm">{vue.explications.map((texte) => <p key={texte}>{texte}</p>)}</div>,
            }]}
        />
    );
}

export default function DebatsVueClient({ slug, theme }: Readonly<{ slug: string; theme: string | null }>) {
    const { legislature } = useLegislature();
    const vue = getDebatsVue(slug);
    if (!vue) return null;

    return (
        <BaseLayout>
            <div className="mb-4 border-b border-main pb-2 sm:mb-6 sm:pb-4">
                <PageHeaderLib collapsible title={vue.titre} subtitle={vue.resume} />
            </div>

            <div className="flex flex-col gap-4 w-full">
                <Explications vue={vue} />
                {!legislature && <SkeletonCardsLib count={4} />}
                {legislature && vue.type === null && <Seances key={legislature.number} legislature={legislature} />}
                {legislature && vue.type !== null && theme === null && (
                    <ThemesQuestions legislature={legislature.number} type={vue.type} />
                )}
                {legislature && vue.type !== null && theme !== null && (
                    <>
                        <div className="themes-choisi">
                            <h2>{capitalizeFirst(theme)}</h2>
                            <Link href={`/debats/${vue.slug}`}>Changer de thème</Link>
                        </div>
                        <Questions key={`${vue.slug}|${theme}`} legislature={legislature.number} type={vue.type} theme={theme} />
                    </>
                )}
            </div>
        </BaseLayout>
    );
}
