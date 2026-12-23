"use client";

import React, { useEffect, useState } from "react";
import { useLegislature } from "@/app/(ui)/providers/legislature-provider";
import { BaseLayout } from "@/app/(ui)/component-library/template/base-layout/base-layout-lib";
import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { TabsLib, tabPanelProps } from "@/app/(ui)/component-library/molecules/tabs/tabs-lib";
import { InputLib } from "@/app/(ui)/component-library/molecules/input/input-lib";
import { SelectLib } from "@/app/(ui)/component-library/molecules/select/select-lib";
import { TablePaginationLib } from "@/app/(ui)/component-library/molecules/table/components/table-pagination-lib";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { ExpandableCardLib } from "@/app/(ui)/component-library/molecules/expandable-card/expandable-card-lib";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { debatsGateway } from "@/app/(ui)/gateways/debats/debats.gateway";
import { questionsGateway } from "@/app/(ui)/gateways/questions/questions.gateway";
import { debatToCard, paroleToItem, questionTexteToItems, questionToCard } from "@/app/(ui)/_shared/adapter/debats-card.adapter";
import { TYPE_QUESTION_LABELS, TYPES_QUESTION } from "@/app/domains/questions/question-type";
import type { PaginatedResult } from "@/app/_shared/pagination/paginated-result";

const TABS = [
    { id: "debats", label: "Débats en séance" },
    { id: "questions", label: "Questions et réponses" },
];
const TOUS = "tous";
const TYPE_OPTIONS = [
    { value: TOUS, label: "Tous les types" },
    ...TYPES_QUESTION.map((type) => ({ value: type, label: TYPE_QUESTION_LABELS[type] })),
];
const SEARCH_DEBOUNCE_MS = 300;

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

function Debats({ legislature }: Readonly<{ legislature: number }>) {
    const { search, setSearch, q } = useRecherche();
    const [page, setPage] = usePage(`${legislature}|${q}`);
    const { data, loading, error, retry } = useAsyncData(
        () => debatsGateway.getDebats(legislature, { q, page }),
        `${legislature}|${q}|${page}`
    );

    return (
        <div className="flex flex-col gap-3">
            <InputLib label="Recherche" placeholder="Rechercher dans le titre du débat" value={search} onChange={setSearch} />
            <ListePaginee
                result={data}
                loading={loading}
                error={error}
                retry={retry}
                page={page}
                onPage={setPage}
                countLabel={(n) => `${n} débat(s)`}
                renderItem={(debat) => (
                    <ExpandableCardLib
                        key={`${legislature}-${debat.id}`}
                        {...debatToCard(debat)}
                        loadItems={async () => (await debatsGateway.getParoles(legislature, debat.id)).map(paroleToItem)}
                    />
                )}
            />
        </div>
    );
}

function Questions({ legislature }: Readonly<{ legislature: number }>) {
    const { search, setSearch, q } = useRecherche();
    const [type, setType] = useState(TOUS);
    const [page, setPage] = usePage(`${legislature}|${q}|${type}`);
    const { data, loading, error, retry } = useAsyncData(
        () => questionsGateway.getQuestionsListe(legislature, { q, type: type === TOUS ? "" : type, page }),
        `${legislature}|${q}|${type}|${page}`
    );

    return (
        <div className="flex flex-col gap-3">
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] items-end">
                <InputLib label="Recherche" placeholder="Sujet ou nom du député" value={search} onChange={setSearch} />
                <SelectLib label="Type" options={TYPE_OPTIONS} value={type} onChange={setType} />
            </div>
            <ListePaginee
                result={data}
                loading={loading}
                error={error}
                retry={retry}
                page={page}
                onPage={setPage}
                countLabel={(n) => `${n} question(s)`}
                renderItem={(question) => (
                    <ExpandableCardLib
                        key={question.uid}
                        {...questionToCard(question, { avecAuteur: true })}
                        loadItems={async () => questionTexteToItems(await questionsGateway.getQuestionTexte(question.uid))}
                    />
                )}
            />
        </div>
    );
}

export default function DebatsPageClient() {
    const { legislature } = useLegislature();
    const [tab, setTab] = useState("debats");

    return (
        <BaseLayout>
            <div className="mb-4 border-b border-main pb-2 sm:mb-8 sm:pb-6">
                <PageHeaderLib
                    collapsible
                    title="Débats publics"
                    subtitle="Ce qui se dit dans l'hémicycle, d'après les comptes rendus des séances, et les questions des députés au Gouvernement."
                />
            </div>

            <div className="flex flex-col gap-4 w-full">
                <TabsLib tabs={TABS} activeId={tab} onChange={setTab} ariaLabel="Débats ou questions" idPrefix="debats" />
                <div {...tabPanelProps("debats", tab)}>
                    {legislature && (tab === "debats"
                        ? <Debats legislature={legislature.number} />
                        : <Questions legislature={legislature.number} />)}
                </div>
            </div>
        </BaseLayout>
    );
}
