"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useLegislature } from "@/app/(ui)/providers/legislature-provider";
import { BaseLayout } from "@/app/(ui)/component-library/template/base-layout/base-layout-lib";
import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { InputLib } from "@/app/(ui)/component-library/molecules/input/input-lib";
import { SelectLib } from "@/app/(ui)/component-library/molecules/select/select-lib";
import { TablePaginationLib } from "@/app/(ui)/component-library/molecules/table/components/table-pagination-lib";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { debatsGateway } from "@/app/(ui)/gateways/debats/debats.gateway";
import { questionsGateway } from "@/app/(ui)/gateways/questions/questions.gateway";
import { DebatCard } from "@/app/(ui)/components/debats/debat-card";
import { QuestionCard } from "@/app/(ui)/components/debats/question-card";
import { ThemesQuestions } from "@/app/(ui)/(views)/(db)/debats/themes-questions";
import { getGroupFullLabel } from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";
import { DebatsVue, getDebatsVue } from "@/app/(ui)/(views)/(db)/debats/debats-vues";
import { capitalizeFirst } from "@/app/_shared/utils/string";
import type { PaginatedResult } from "@/app/_shared/pagination/paginated-result";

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

/** Recherche saisie, et sa valeur retenue après une pause dans la frappe. */
function useRecherche() {
    const [search, setSearch] = useState("");
    const [q, setQ] = useState("");
    useEffect(() => {
        const timer = setTimeout(() => setQ(search), SEARCH_DEBOUNCE_MS);
        return () => clearTimeout(timer);
    }, [search]);
    return { search, setSearch, q };
}

/** Page courante, ramenée à la première quand la recherche ou les filtres changent. */
function usePage(filtres: string) {
    const [etat, setEtat] = useState({ filtres, page: 1 });
    const page = etat.filtres === filtres ? etat.page : 1;
    return [page, (next: number) => setEtat({ filtres, page: next })] as const;
}

function ListePaginee<T>({ result, loading, error, retry, page, onPage, countLabel, renderItem }: Readonly<{
    result: PaginatedResult<T> | undefined;
    loading: boolean;
    error: boolean;
    retry: () => void;
    page: number;
    onPage: (page: number) => void;
    countLabel: (n: number) => string;
    renderItem: (item: T) => React.ReactNode;
}>) {
    if (error) return <ErrorStateLib onRetry={retry} />;
    if (!result) return <p className="expandable-card-list__empty">Chargement…</p>;
    return (
        <>
            <span className="expandable-card-list__count">{loading ? "Chargement…" : countLabel(result.total)}</span>
            {result.items.length === 0 && <p className="expandable-card-list__empty">Aucun résultat ne correspond à ces critères.</p>}
            <div className="flex flex-col gap-3">{result.items.map(renderItem)}</div>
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

function Seances({ legislature }: Readonly<{ legislature: number }>) {
    const { search, setSearch, q } = useRecherche();
    const [genre, setGenre] = useState(TOUS);
    const [page, setPage] = usePage(`${legislature}|${q}|${genre}`);
    const { data, loading, error, retry } = useAsyncData(
        () => debatsGateway.getDebats(legislature, { q, genre: choix(genre), page }),
        `${legislature}|${q}|${genre}|${page}`
    );

    return (
        <div className="flex flex-col gap-3">
            <div className="debats-filtres">
                <InputLib label="Recherche" placeholder="Un mot du titre : budget, logement…" value={search} onChange={setSearch} />
                <SelectLib label="Afficher" options={GENRE_OPTIONS} value={genre} onChange={setGenre} />
            </div>
            <ListePaginee
                result={data}
                loading={loading}
                error={error}
                retry={retry}
                page={page}
                onPage={setPage}
                countLabel={(n) => `${n} débat(s)`}
                renderItem={(debat) => <DebatCard key={debat.id} debat={debat} legislature={legislature} />}
            />
        </div>
    );
}

function Questions({ legislature, type, theme }: Readonly<{ legislature: number; type: string; theme: string }>) {
    const { search, setSearch, q } = useRecherche();
    const [groupe, setGroupe] = useState(TOUS);
    const [reponse, setReponse] = useState(TOUS);
    const filtres = `${legislature}|${type}|${q}|${theme}|${groupe}|${reponse}`;
    const [page, setPage] = usePage(filtres);
    const { data, loading, error, retry } = useAsyncData(
        () => questionsGateway.getQuestionsListe(legislature, {
            q, type, theme, groupe: choix(groupe), reponse: choix(reponse), page,
        }),
        `${filtres}|${page}`
    );
    // Choix du filtre de groupe : ceux des députés sur la législature.
    const { data: ensemble } = useAsyncData(() => questionsGateway.getQuestions(legislature), String(legislature));
    const groupeOptions = [
        { value: TOUS, label: "Tous les groupes" },
        ...[...new Set((ensemble?.deputes ?? []).flatMap((d) => d.groupeCode ?? []))]
            .map((code) => ({ value: code, label: getGroupFullLabel(code) }))
            .sort((a, b) => a.label.localeCompare(b.label, "fr")),
    ];

    return (
        <div className="flex flex-col gap-3">
            <div className="debats-filtres">
                <InputLib label="Recherche" placeholder="Un sujet ou un nom" value={search} onChange={setSearch} />
                <SelectLib label="Groupe du député" options={groupeOptions} value={groupe} onChange={setGroupe} />
                <SelectLib label="Réponse" options={REPONSE_OPTIONS} value={reponse} onChange={setReponse} />
            </div>
            <ListePaginee
                result={data}
                loading={loading}
                error={error}
                retry={retry}
                page={page}
                onPage={setPage}
                countLabel={(n) => `${n} question(s)`}
                renderItem={(question) => <QuestionCard key={question.uid} question={question} />}
            />
        </div>
    );
}

function Explications({ vue }: Readonly<{ vue: DebatsVue }>) {
    return (
        <section className="debats-explications" style={{ "--debats-color": vue.couleur } as React.CSSProperties} aria-label="Comment ça marche">
            <h2>Comment ça marche</h2>
            {vue.explications.map((texte) => <p key={texte}>{texte}</p>)}
        </section>
    );
}

export default function DebatsVueClient({ slug, theme }: Readonly<{ slug: string; theme: string | null }>) {
    const { legislature } = useLegislature();
    const vue = getDebatsVue(slug);
    if (!vue) return null;

    return (
        <BaseLayout>
            <div className="mb-4 border-b border-main pb-2 sm:mb-8 sm:pb-6">
                <Link href="/debats" className="debats-retour">
                    <ArrowLeft aria-hidden="true" size={14} /> Débats publics
                </Link>
                <PageHeaderLib collapsible title={vue.titre} subtitle={vue.resume} />
            </div>

            <div className="flex flex-col gap-4 w-full">
                <Explications vue={vue} />
                {legislature && vue.type === null && <Seances legislature={legislature.number} />}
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
