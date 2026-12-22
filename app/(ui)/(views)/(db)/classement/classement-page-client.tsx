"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { BaseLayout } from "@/app/(ui)/component-library/template/base-layout/base-layout-lib";
import { useEffectifsLegislature } from "@/app/(ui)/_shared/hook/use-effectifs-legislature";
import { classementSubtitle, classementTitle } from "@/app/_shared/seo/assemblee-titles";
import { PageHeaderLib } from "@/app/(ui)/component-library/template/headers/page-header/page-header-lib";
import { TabsLib, tabPanelProps } from "@/app/(ui)/component-library/molecules/tabs/tabs-lib";
import { SelectLib } from "@/app/(ui)/component-library/molecules/select/select-lib";
import { InputLib } from "@/app/(ui)/component-library/molecules/input/input-lib";
import { TableLib, type ColumnDef } from "@/app/(ui)/component-library/molecules/table/table-lib";
import { TablePaginationLib } from "@/app/(ui)/component-library/molecules/table/components/table-pagination-lib";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { styleChiffreScore } from "@/app/(ui)/components/score/score-card-lib";
import { GroupCell } from "@/app/(ui)/components/groups/group-cell";
import { PhotoDepute } from "@/app/(ui)/components/deputes/photo-depute";
import { useLegislature } from "@/app/(ui)/providers/legislature-provider";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { formatValeurScore } from "@/app/(ui)/_shared/adapter/score.adapter";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { groupesGateway } from "@/app/(ui)/gateways/groupes/groupes.gateway";
import { THEME_GLOBAL, type DeputeClassementLigneDTO, type ScoreClassementDTO } from "@/app/domains/deputes/dto/score-classement.dto";
import { nomTriDepute, ordonnerClassement, parseOrdreClassement, reclasserClassement, type OrdreClassement } from "@/app/domains/deputes/score-classement";
import { useScoreBareme } from "@/app/(ui)/components/score/use-score-bareme";
import { ScoreBaremePanel } from "@/app/(ui)/components/score/score-bareme-panel";
import type { GroupeClassementLigneDTO } from "@/app/domains/groupes/dto/groupe-classement.dto";
import {
    filtrerClassement,
    pageDeLigne,
    parseVueClassement,
    TAILLE_PAGE_CLASSEMENT,
    type VueClassement,
} from "./classement-filtre";

const ID_ONGLETS = "classement";

const OPTIONS_ORDRE: { value: OrdreClassement; label: string }[] = [
    { value: "meilleurs", label: "Plus haut score d'abord" },
    { value: "moins-bons", label: "Plus faible score d'abord" },
];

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
    ordre: OrdreClassement;
    onOrdreChange: (ordre: OrdreClassement) => void;
    focus: string | null;
    getCle: (ligne: L) => string;
    libelle: (ligne: L) => string;
    colonneEntite: ColumnDef<L>[];
    nomEntites: string;
    placeholderRecherche: string;
    /** Remplace les scores du classement global (barème choisi) ; absent : scores des vues. */
    ajuster?: ((classement: ScoreClassementDTO<L>) => ScoreClassementDTO<L>) | null;
    /** Scores du barème choisi en cours de calcul : le tableau attend. */
    enAttente?: boolean;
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
    ordre,
    onOrdreChange,
    focus,
    getCle,
    libelle,
    colonneEntite,
    nomEntites,
    placeholderRecherche,
    ajuster = null,
    enAttente = false,
}: ClassementVueProps<L>) {
    const { data: brut, error, loading, retry } = useAsyncData(fetcher, cle);
    const personnalise = ajuster !== null && brut?.theme === THEME_GLOBAL;
    const data = useMemo(() => (brut && personnalise && ajuster ? ajuster(brut) : brut), [brut, personnalise, ajuster]);
    const [recherche, setRecherche] = useState("");
    // null : page de la ligne `focus` à l'arrivée ; toute action de l'utilisateur fixe la page.
    const [page, setPage] = useState<number | null>(null);
    const defile = useRef(false);

    const filtrees = useMemo(
        () => filtrerClassement(ordonnerClassement(data?.lignes ?? [], ordre), recherche, libelle),
        [data, ordre, recherche, libelle],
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
            { id: "rang", header: "Rang", align: "center", cell: (l) => <RangCell rang={l.rang} /> },
            ...colonneEntite,
            { id: "score", header: personnalise ? "Votre score" : "Score", align: "center", cell: (l) => <ScoreCell score={l.score} /> },
        ];
        const unite = data?.unite ?? null;
        if (unite === null) return base;
        return [
            ...base,
            {
                id: "valeur",
                header: "Mesure",
                align: "center",
                cell: (l) => <span className="tabular-nums">{formatValeurScore(l.valeur, unite) ?? "—"}</span>,
            },
        ];
    }, [colonneEntite, data?.unite, personnalise]);

    if (error) return <ErrorStateLib message="Impossible de charger le classement." onRetry={retry} />;

    const themeChoisi = data?.themes.find((t) => t.id === theme);
    const options = [
        { value: THEME_GLOBAL, label: "Score global" },
        ...(data?.themes ?? []).map((t) => ({ value: t.id, label: t.label })),
    ];

    return (
        <div className="flex flex-col gap-4">
            <div className="grid gap-3 sm:grid-cols-3">
                <SelectLib
                    label="Classer selon"
                    options={options}
                    value={theme}
                    onChange={(value) => {
                        setPage(1);
                        onThemeChange(value);
                    }}
                />
                <SelectLib
                    label="Ordre"
                    options={OPTIONS_ORDRE}
                    value={ordre}
                    onChange={(value) => {
                        setPage(1);
                        onOrdreChange(parseOrdreClassement(value));
                    }}
                />
                <InputLib
                    label="Rechercher"
                    placeholder={placeholderRecherche}
                    value={recherche}
                    onChange={(value) => {
                        setPage(1);
                        setRecherche(value);
                    }}
                />
            </div>

            {data && (
                <p className="text-sm text-subtitle-accent">
                    {themeChoisi
                        ? themeChoisi.description
                        : personnalise
                            ? "Score global selon votre barème : le pourcentage de députés devancés, avec vos poids de thèmes."
                            : "Score global : le pourcentage de députés devancés, tous thèmes pondérés."}
                    {" "}
                    {data.effectif} {nomEntites} classés.
                </p>
            )}

            <TableLib
                rows={lignesPage}
                columns={columns}
                getRowKeyAction={getCle}
                loading={loading || (enAttente && brut?.theme === THEME_GLOBAL)}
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
                    onFirstAction={() => setPage(1)}
                    onLastAction={() => setPage(pageCount)}
                />
            )}
        </div>
    );
}

const COLONNES_DEPUTES: ColumnDef<DeputeClassementLigneDTO>[] = [
    {
        id: "depute",
        header: "Député",
        align: "center",
        cell: (l) => (
            <Link href={`/deputes/${l.uid}`} className="inline-flex items-center gap-3 font-medium hover:underline">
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
        align: "center",
        cell: (l) => (l.groupeCode
            ? <GroupCell code={l.groupeCode} label={l.groupeLabel} />
            : <span className="text-subtitle-accent">—</span>),
    },
];

const COLONNES_GROUPES: ColumnDef<GroupeClassementLigneDTO>[] = [
    { id: "groupe", header: "Groupe", align: "center", cell: (l) => <span className="inline-flex items-center gap-3"><GroupCell code={l.code} label={l.label} /><span>{l.label}</span></span> },
    { id: "membres", header: "Députés", align: "center", cell: (l) => <span className="tabular-nums">{l.nbDeputes}</span> },
];

const cleDepute = (l: DeputeClassementLigneDTO) => l.uid;
const libelleDepute = (l: DeputeClassementLigneDTO) => `${l.prenom} ${l.nom}`;
const cleGroupe = (l: GroupeClassementLigneDTO) => l.code;
const libelleGroupe = (l: GroupeClassementLigneDTO) => `${l.code} ${l.label}`;

export default function ClassementPageClient({ nbDeputes = null, nbGroupes = null, totalLegislature = null }: {
    /** Effectifs de la législature en cours, lus côté serveur : annoncés dans le titre (HTML initial). */
    nbDeputes?: number | null;
    nbGroupes?: number | null;
    totalLegislature?: number | null;
}) {
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const { legislature } = useLegislature();
    // Les effectifs du serveur valent pour la législature en cours ; sur une autre, ils sont chargés.
    const effectifs = useEffectifsLegislature({
        legislature: legislature?.number ?? null,
        serveur: { legislature: totalLegislature, deputes: nbDeputes, groupes: nbGroupes, scrutins: null },
        besoins: { groupes: true },
    });
    const legislatureNum = legislature?.number ?? null;

    const [vue, setVue] = useState<VueClassement>(() => parseVueClassement(searchParams.get("vue")));
    const [theme, setTheme] = useState(() => searchParams.get("theme") ?? THEME_GLOBAL);
    const [ordre, setOrdre] = useState<OrdreClassement>(() => parseOrdreClassement(searchParams.get("ordre")));
    const focus = searchParams.get("focus");
    const scoreBareme = useScoreBareme(legislatureNum, { toujours: true });
    const { scores } = scoreBareme;
    const enAttente = scoreBareme.personnalise && scores === null && !scoreBareme.bareme.error;

    const ajusterDeputes = useMemo(() => {
        if (scores === null) return null;
        return (c: ScoreClassementDTO<DeputeClassementLigneDTO>) => reclasserClassement(
            c,
            c.lignes.map((l) => {
                const s = scores.deputes.get(l.uid);
                return { ...l, score: s?.score ?? null, rang: s?.rang ?? null };
            }),
            nomTriDepute
        );
    }, [scores]);

    const ajusterGroupes = useMemo(() => {
        if (scores === null) return null;
        return (c: ScoreClassementDTO<GroupeClassementLigneDTO>) => reclasserClassement(
            c,
            c.lignes.map((l) => {
                const s = scores.groupes.get(l.code);
                return { ...l, score: s?.score ?? null, rang: s?.rang ?? null, nbDeputes: s?.nbDeputes ?? null };
            }),
            (l) => l.label
        );
    }, [scores]);

    const majUrl = (prochaineVue: VueClassement, prochainTheme: string, prochainOrdre: OrdreClassement = ordre) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("vue", prochaineVue);
        if (prochainTheme === THEME_GLOBAL) params.delete("theme");
        else params.set("theme", prochainTheme);
        if (prochainOrdre === "meilleurs") params.delete("ordre");
        else params.set("ordre", prochainOrdre);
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
    const changerOrdre = (prochain: OrdreClassement) => {
        setOrdre(prochain);
        majUrl(vue, theme, prochain);
    };

    return (
        <BaseLayout>
            <div className="mb-8 border-b border-main pb-6">
                <PageHeaderLib
                    title={classementTitle(effectifs.deputes, effectifs.groupes)}
                    subtitle={classementSubtitle()}
                />
            </div>

            <div className="flex flex-col gap-6">
                {theme === THEME_GLOBAL && <ScoreBaremePanel score={scoreBareme} />}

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
                            key="deputes"
                            cle={`deputes|${legislatureNum}|${theme}`}
                            fetcher={legislatureNum === null ? null : () => deputesGateway.getDeputesClassement(legislatureNum, theme)}
                            theme={theme}
                            onThemeChange={changerTheme}
                            ordre={ordre}
                            onOrdreChange={changerOrdre}
                            focus={focus}
                            getCle={cleDepute}
                            libelle={libelleDepute}
                            colonneEntite={COLONNES_DEPUTES}
                            nomEntites="députés"
                            placeholderRecherche="Nom du député"
                            ajuster={ajusterDeputes}
                            enAttente={enAttente}
                        />
                    ) : (
                        <ClassementVue
                            key="groupes"
                            cle={`groupes|${legislatureNum}|${theme}`}
                            fetcher={legislatureNum === null ? null : () => groupesGateway.getGroupesClassement(legislatureNum, theme)}
                            theme={theme}
                            onThemeChange={changerTheme}
                            ordre={ordre}
                            onOrdreChange={changerOrdre}
                            focus={focus}
                            getCle={cleGroupe}
                            libelle={libelleGroupe}
                            colonneEntite={COLONNES_GROUPES}
                            nomEntites="groupes"
                            placeholderRecherche="Sigle ou nom du groupe"
                            ajuster={ajusterGroupes}
                            enAttente={enAttente}
                        />
                    )}
                </div>
            </div>
        </BaseLayout>
    );
}
