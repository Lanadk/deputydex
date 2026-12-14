"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { BaseLayout } from "@/app/(ui)/component-library/template/base-layout/base-layout-lib";
import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { TabsLib, tabPanelProps } from "@/app/(ui)/component-library/molecules/tabs/tabs-lib";
import { SelectLib } from "@/app/(ui)/component-library/molecules/select/select-lib";
import { InputLib } from "@/app/(ui)/component-library/molecules/input/input-lib";
import { TableLib, type ColumnDef } from "@/app/(ui)/component-library/molecules/table/table-lib";
import { TablePaginationLib } from "@/app/(ui)/component-library/molecules/table/components/table-pagination-lib";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { styleChiffreScore } from "@/app/(ui)/component-library/molecules/cards/score-card/score-card-lib";
import { GroupCell } from "@/app/(ui)/components/groups/group-cell";
import { PhotoDepute } from "@/app/(ui)/components/deputes/photo-depute";
import { useLegislature } from "@/app/(ui)/providers/legislature-provider";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { formatValeurScore } from "@/app/(ui)/_shared/adapter/score.adapter";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";
import { THEME_GLOBAL, type DeputeClassementLigneDTO, type ScoreClassementDTO } from "@/app/domains/deputes/dto/score-classement.dto";
import type { GroupeClassementLigneDTO } from "@/app/domains/groupes/dto/groupe-classement.dto";
import {
    filtrerClassement,
    pageDeLigne,
    parseVueClassement,
    TAILLE_PAGE_CLASSEMENT,
    type VueClassement,
} from "./classement-filtre";

const ID_ONGLETS = "classement";

const ONGLETS: { id: VueClassement; label: string }[] = [
    { id: "deputes", label: "Députés" },
    { id: "groupes", label: "Groupes" },
];

type LigneClassement = { score: number | null; rang: number | null; valeur: number | null };

type ClassementVueProps<L extends LigneClassement> = {
    /** Clé de chargement : relance la requête quand elle change. */
    cle: string;
    fetcher: (() => Promise<ScoreClassementDTO<L>>) | null;
    theme: string;
    onThemeChange: (theme: string) => void;
    focus: string | null;
    getCle: (ligne: L) => string;
    libelle: (ligne: L) => string;
    colonneEntite: ColumnDef<L>[];
    nomEntites: string;
    placeholderRecherche: string;
};

function ScoreCell({ score }: { score: number | null }) {
    if (score === null) return <span className="text-subtitle-accent">—</span>;
    return <span className="score-chiffre font-bold tabular-nums" style={styleChiffreScore(score)}>{score}</span>;
}

function RangCell({ rang }: { rang: number | null }) {
    if (rang === null) return <span className="text-subtitle-accent" title="Pas assez de données pour être classé">—</span>;
    return <span className="font-semibold tabular-nums">{rang}</span>;
}

function ClassementVue<L extends LigneClassement>({
    cle,
    fetcher,
    theme,
    onThemeChange,
    focus,
    getCle,
    libelle,
    colonneEntite,
    nomEntites,
    placeholderRecherche,
}: ClassementVueProps<L>) {
    const { data, error, loading, retry } = useAsyncData(fetcher, cle);
    const [recherche, setRecherche] = useState("");
    const [page, setPage] = useState<number | null>(null);
    const defile = useRef(false);

    const filtrees = useMemo(
        () => filtrerClassement(data?.lignes ?? [], recherche, libelle),
        [data, recherche, libelle],
    );
    const pageCount = Math.max(1, Math.ceil(filtrees.length / TAILLE_PAGE_CLASSEMENT));
    const pageFocus = focus === null ? null : pageDeLigne(filtrees, focus, getCle, TAILLE_PAGE_CLASSEMENT);
    const pageCourante = Math.min(page ?? pageFocus ?? 1, pageCount);
    const lignesPage = filtrees.slice((pageCourante - 1) * TAILLE_PAGE_CLASSEMENT, pageCourante * TAILLE_PAGE_CLASSEMENT);

    useEffect(() => {
        if (defile.current || !data || focus === null) return;
        defile.current = true;
        document.querySelector(".table-lib__tr--highlight")?.scrollIntoView({ block: "center" });
    }, [data, focus]);

    const columns = useMemo<ColumnDef<L>[]>(() => {
        const base: ColumnDef<L>[] = [
            { id: "rang", header: "Rang", align: "center", width: "80px", cell: (l) => <RangCell rang={l.rang} /> },
            ...colonneEntite,
            { id: "score", header: "Score", align: "right", width: "80px", cell: (l) => <ScoreCell score={l.score} /> },
        ];
        const unite = data?.unite ?? null;
        if (unite === null) return base;
        return [
            ...base,
            {
                id: "valeur",
                header: "Mesure",
                align: "right",
                width: "120px",
                cell: (l) => <span className="tabular-nums">{formatValeurScore(l.valeur, unite) ?? "—"}</span>,
            },
        ];
    }, [colonneEntite, data?.unite]);

    if (error) return <ErrorStateLib message="Impossible de charger le classement." onRetry={retry} />;

    const themeChoisi = data?.themes.find((t) => t.id === theme);
    const options = [
        { value: THEME_GLOBAL, label: "Score global" },
        ...(data?.themes ?? []).map((t) => ({ value: t.id, label: t.label })),
    ];

    return (
        <div className="flex flex-col gap-4">
            <div className="grid gap-3 sm:grid-cols-2">
                <SelectLib
                    label="Classer selon"
                    options={options}
                    value={theme}
                    onChange={(value) => {
                        setPage(null);
                        onThemeChange(value);
                    }}
                />
                <InputLib
                    label="Rechercher"
                    placeholder={placeholderRecherche}
                    value={recherche}
                    onChange={(value) => {
                        setPage(null);
                        setRecherche(value);
                    }}
                />
            </div>

            {data && (
                <p className="text-sm text-subtitle-accent">
                    {themeChoisi ? themeChoisi.description : "Score global : la part des autres qu'il fait mieux que, tous thèmes pondérés."}
                    {" "}
                    {data.effectif} {nomEntites} classés.
                </p>
            )}

            <TableLib
                rows={lignesPage}
                columns={columns}
                getRowKeyAction={getCle}
                loading={loading}
                emptyLabel="Aucun résultat"
                striped
                highlightedRowKey={focus}
            />

            {filtrees.length > TAILLE_PAGE_CLASSEMENT && (
                <TablePaginationLib
                    page={pageCourante}
                    pageCount={pageCount}
                    total={filtrees.length}
                    onPrevAction={() => setPage(Math.max(1, pageCourante - 1))}
                    onNextAction={() => setPage(Math.min(pageCount, pageCourante + 1))}
                />
            )}
        </div>
    );
}

const COLONNES_DEPUTES: ColumnDef<DeputeClassementLigneDTO>[] = [
    {
        id: "depute",
        header: "Député",
        align: "left",
        cell: (l) => (
            <Link href={`/deputes/${l.uid}`} className="flex items-center gap-3 font-medium hover:underline">
                <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full">
                    <PhotoDepute src={l.photoPath} nom={`${l.prenom} ${l.nom}`} fill sizes="36px" />
                </span>
                <span>{l.prenom} {l.nom}</span>
            </Link>
        ),
    },
    {
        id: "groupe",
        header: "Groupe",
        align: "left",
        cell: (l) => (l.groupeCode
            ? <span className="flex min-w-0 items-center gap-3"><GroupCell code={l.groupeCode} label={l.groupeLabel} />{l.groupeLabel && <span className="truncate">{l.groupeLabel}</span>}</span>
            : <span className="text-subtitle-accent">—</span>),
    },
];

const COLONNES_GROUPES: ColumnDef<GroupeClassementLigneDTO>[] = [
    { id: "groupe", header: "Groupe", align: "left", cell: (l) => <span className="flex items-center gap-3"><GroupCell code={l.code} label={l.label} /><span>{l.label}</span></span> },
    { id: "membres", header: "Députés", align: "right", width: "90px", cell: (l) => <span className="tabular-nums">{l.nbDeputes}</span> },
];

const cleDepute = (l: DeputeClassementLigneDTO) => l.uid;
const libelleDepute = (l: DeputeClassementLigneDTO) => `${l.prenom} ${l.nom}`;
const cleGroupe = (l: GroupeClassementLigneDTO) => l.code;
const libelleGroupe = (l: GroupeClassementLigneDTO) => `${l.code} ${l.label}`;

export default function ClassementPageClient() {
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const { legislature } = useLegislature();
    const legislatureNum = legislature?.number ?? null;

    const [vue, setVue] = useState<VueClassement>(() => parseVueClassement(searchParams.get("vue")));
    const [theme, setTheme] = useState(() => searchParams.get("theme") ?? THEME_GLOBAL);
    const focus = searchParams.get("focus");

    const majUrl = (prochaineVue: VueClassement, prochainTheme: string) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("vue", prochaineVue);
        if (prochainTheme === THEME_GLOBAL) params.delete("theme");
        else params.set("theme", prochainTheme);
        window.history.replaceState(null, "", `${pathname}?${params.toString()}`);
    };

    const changerVue = (id: string) => {
        const prochaine = parseVueClassement(id);
        setVue(prochaine);
        majUrl(prochaine, theme);
    };
    const changerTheme = (prochain: string) => {
        setTheme(prochain);
        majUrl(vue, prochain);
    };

    return (
        <BaseLayout>
            <div className="mb-8 border-b border-main pb-6">
                <PageHeaderLib
                    title="Classement"
                    subtitle="Les députés et les groupes classés par score d'activité sur la législature, au global ou thème par thème. Le score sur 100 est la part des autres qu'il fait mieux que."
                />
            </div>

            <div className="flex flex-col gap-6">
                <TabsLib
                    tabs={ONGLETS}
                    activeId={vue}
                    onChange={changerVue}
                    ariaLabel="Classer les députés ou les groupes"
                    idPrefix={ID_ONGLETS}
                    variant="segmented"
                />

                <div {...tabPanelProps(ID_ONGLETS, vue)}>
                    {vue === "deputes" ? (
                        <ClassementVue
                            cle={`deputes|${legislatureNum}|${theme}`}
                            fetcher={legislatureNum === null ? null : () => deputesGateway.getDeputesClassement(legislatureNum, theme)}
                            theme={theme}
                            onThemeChange={changerTheme}
                            focus={focus}
                            getCle={cleDepute}
                            libelle={libelleDepute}
                            colonneEntite={COLONNES_DEPUTES}
                            nomEntites="députés"
                            placeholderRecherche="Nom du député"
                        />
                    ) : (
                        <ClassementVue
                            cle={`groupes|${legislatureNum}|${theme}`}
                            fetcher={legislatureNum === null ? null : () => groupesGateway.getGroupesClassement(legislatureNum, theme)}
                            theme={theme}
                            onThemeChange={changerTheme}
                            focus={focus}
                            getCle={cleGroupe}
                            libelle={libelleGroupe}
                            colonneEntite={COLONNES_GROUPES}
                            nomEntites="groupes"
                            placeholderRecherche="Sigle ou nom du groupe"
                        />
                    )}
                </div>
            </div>
        </BaseLayout>
    );
}
