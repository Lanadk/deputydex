import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";

// Chaque graphique (chargé à la demande) est remplacé par un relevé de ses props.
type Props = Record<string, unknown>;
const charts: { name: string; props: Props }[] = [];
const preloads: string[] = [];
jest.mock("@/app/(ui)/component-library/molecules/chart/lazy-charts", () => {
    const lazy = (name: string) =>
        Object.assign(
            (props: Props) => {
                charts.push({ name, props });
                return <div data-testid={name} />;
            },
            { preload: () => { preloads.push(name); return Promise.resolve(); } },
        );
    return {
        CHART_DEFAULT_HEIGHT: 320,
        SCATTER_DEFAULT_HEIGHT: 360,
        RADAR_DEFAULT_HEIGHT: 420,
        ChartLoadingFrame: ({ title, height }: { title?: string; height?: number }) => <div data-testid="frame">{`${title}:${height}`}</div>,
        LazyBarChartLib: lazy("Bar"),
        LazyStackedBarChartLib: lazy("StackedBar"),
        LazyLineChartLib: lazy("Line"),
        LazyDashedLineChartLib: lazy("DashedLine"),
        LazyPieChartLib: lazy("Pie"),
        LazyDonutChartLib: lazy("Donut"),
        LazyScatterChartLib: lazy("Scatter"),
        LazyRadarChartLib: lazy("Radar"),
    };
});
// react-activity-calendar est publié en ESM seul.
jest.mock("@/app/(ui)/component-library/molecules/activity-calendar/activity-calendar-lib", () => ({
    ActivityCalendarLib: () => <div data-testid="calendrier" />,
}));
jest.mock("@/app/(ui)/components/groups/group-card", () => ({
    GroupCard: ({ code, theme }: { code: string; theme: { chart: string } }) => <div data-testid="groupe">{`${code}:${theme.chart}`}</div>,
}));
jest.mock("@/app/(ui)/components/deputes/depute-mini-card", () => ({
    DeputeMiniCard: ({ fullName, theme }: { fullName: string; theme: { chart: string } }) => <div data-testid="depute">{`${fullName}:${theme.chart}`}</div>,
}));
jest.mock("@/app/(ui)/components/scrutins/scrutin-hemicycle-plan", () => ({
    ScrutinHemicyclePlan: ({ seats, title, seatScale }: { seats: unknown[]; title?: string; seatScale?: number }) => (
        <div data-testid="plan">{`${seats.length}:${title}:${seatScale}`}</div>
    ),
}));
const filterBar: { props?: { filterFields?: { field: string; selectOptions?: unknown }[]; onQueryChange: (q: unknown) => void } } = {};
jest.mock("@/app/(ui)/component-library/molecules/filter-bar/filter-bar-lib", () => ({
    FilterBarLib: (props: never) => {
        filterBar.props = props;
        return <div data-testid="filtres" />;
    },
}));
const exportRows = jest.fn();
jest.mock("@/app/(ui)/component-library/_core/export/export-rows", () => ({
    exportRows: (...args: unknown[]) => exportRows(...args),
}));
const statData: { data: unknown; loading: boolean } = { data: null, loading: false };
jest.mock("@/app/(ui)/_shared/statistics/data/use-stat-data", () => ({
    useStatData: () => statData,
}));

import { mockMatchMedia } from "@/app/(ui)/component-library/_core/hooks/match-media.mock";
import { BlockChartRenderer } from "@/app/(ui)/section-engine/blocks/chart/block-chart-renderer";
import { BlockParagraphRenderer } from "@/app/(ui)/section-engine/blocks/paragraph/block-paragraph-renderer";
import { BlockTableRenderer } from "@/app/(ui)/section-engine/blocks/table/block-table-renderer";
import { BlockCardRenderer } from "@/app/(ui)/section-engine/blocks/card/block-card-renderer";
import { SITE_CARDS } from "@/app/(ui)/section-engine/site-cards";
import { useSiteEntityStat } from "@/app/(ui)/section-engine/site-entity-stat";
import { RenderStatChart } from "@/app/(ui)/components/statistics/render-stat-chart";
import { BlockHemicycleRenderer } from "@/app/(ui)/section-engine/blocks/hemicycle/block-hemicycle-renderer";
import { BlockEntityChartRenderer } from "@/app/(ui)/section-engine/blocks/entity-chart/block-entity-chart-renderer";
import { BlockSectionRenderer } from "@/app/(ui)/section-engine/site-engine";
import type { SectionBlock } from "@/app/(ui)/section-engine/core/section-block.types";
import type { ChartConfig, ChartDataWrapper } from "@/app/(ui)/section-engine/blocks/chart/chart-config.types";
import type { TableConfig } from "@/app/(ui)/section-engine/blocks/table/table-config.types";
import type { CardConfig, CardDataWrapper } from "@/app/(ui)/section-engine/blocks/card/card-config.types";
import { getCanonicalGroupChartColor } from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";

const RN = getCanonicalGroupChartColor("RN");

beforeEach(() => {
    mockMatchMedia(1280);
    charts.length = 0;
    preloads.length = 0;
    exportRows.mockReset();
    delete filterBar.props;
    statData.data = null;
    statData.loading = false;
});

const dernier = (name: string) => charts.filter((c) => c.name === name).at(-1)!.props;

describe("BlockChartRenderer", () => {
    const config = (displayType: ChartConfig["displayType"], variant?: "parliament-group"): ChartConfig =>
        ({ id: "c", title: "Titre", theme: "t", displayType, variant }) as ChartConfig;
    const renderChart = (c: ChartConfig, data: ChartDataWrapper | null, loading = false) =>
        render(<BlockChartRenderer config={c} data={data} loading={loading} />);

    it("sans donnée : rien, ou le cadre de chargement à la hauteur du type ; précharge le code du graphique", () => {
        const { container, rerender } = renderChart(config("bar"), null);
        expect(container).toBeEmptyDOMElement();
        expect(preloads).toEqual(["Bar"]);

        rerender(<BlockChartRenderer config={config("radar")} data={null} loading />);
        expect(screen.getByTestId("frame")).toHaveTextContent("Titre:420");
        rerender(<BlockChartRenderer config={config("scatter")} data={null} loading />);
        expect(screen.getByTestId("frame")).toHaveTextContent("Titre:360");
        rerender(<BlockChartRenderer config={config("line")} data={null} loading />);
        expect(screen.getByTestId("frame")).toHaveTextContent("Titre:320");
        expect(preloads).toEqual(["Bar", "Radar", "Scatter", "Line"]);
    });

    it.each([
        ["bar", "Bar"],
        ["pie", "Pie"],
        ["donut", "Donut"],
    ] as const)("%s : couleur du groupe nommé par chaque libellé pour le variant parliament-group", (type, chart) => {
        renderChart(config(type, "parliament-group"), { data: [{ label: "RN", value: 1 }] });
        const p = dernier(chart);
        expect((p.colorByLabel as (l: string) => string)("RN")).toBe(RN);
        expect(p.title).toBe("Titre");
    });

    it("donut : chaque part reçoit son libellé comme id ; variant par défaut : pas de colorByLabel", () => {
        renderChart(config("donut"), { data: [{ label: "A", value: 1 }] });
        expect(dernier("Donut").data).toEqual([{ label: "A", value: 1, id: "A" }]);
        expect(dernier("Donut").colorByLabel).toBeUndefined();
    });

    it.each([
        ["bar-multi", "Bar"],
        ["stacked-bar", "StackedBar"],
        ["line-multi", "Line"],
        ["line-dashed-multi", "DashedLine"],
    ] as const)("%s : séries transmises", (type, chart) => {
        const series = [{ dataKey: "a", label: "A" }];
        const markers = [{ at: "x", label: "m" }];
        renderChart(config(type, "parliament-group"), { data: [{ label: "x", a: 1 }], series, markers });
        const p = dernier(chart);
        expect(p.series).toBe(series);
        if (type === "line-multi") expect(p.markers).toBe(markers);
        if (type === "stacked-bar") expect(p.colorByLabel).toBeUndefined();
        else expect((p.colorByLabel as (l: string) => string)("RN")).toBe(RN);
    });

    it.each([
        ["line", "Line"],
        ["line-dashed", "DashedLine"],
    ] as const)("%s : une seule courbe à la couleur du groupe, pour le variant parliament-group seulement", (type, chart) => {
        const data = { data: [{ label: "x", value: 1 }], groupLabel: "RN" };
        const { rerender } = renderChart(config(type, "parliament-group"), data);
        expect(dernier(chart).color).toBe(RN);
        rerender(<BlockChartRenderer config={config(type)} data={data} loading={false} />);
        expect(dernier(chart).color).toBeUndefined();
    });

    it("scatter : séries et options à plat", () => {
        const series = [{ id: "s", label: "S", data: [] }];
        renderChart(config("scatter"), { series, xLabel: "X", yMax: 10 });
        expect(dernier("Scatter")).toMatchObject({ series, xLabel: "X", yMax: 10, title: "Titre" });
    });

    it("radar : sélectionnable seulement avec defaultSelected", () => {
        const radar = { axes: ["a", "b", "c"], series: [], coloredAxes: true };
        const { rerender } = renderChart(config("radar", "parliament-group"), radar);
        expect(dernier("Radar")).toMatchObject({ selectable: false, coloredAxes: true });
        expect((dernier("Radar").colorByLabel as (l: string) => string)("RN")).toBe(RN);

        rerender(<BlockChartRenderer config={config("radar")} data={{ ...radar, defaultSelected: ["x"], maxSelected: 2 }} loading={false} />);
        expect(dernier("Radar")).toMatchObject({ selectable: true, defaultSelected: ["x"], maxSelected: 2 });
    });
});

describe("BlockParagraphRenderer", () => {
    it("rend chaque type d'item", () => {
        render(
            <BlockParagraphRenderer
                items={[
                    { type: "subheading", content: "Sous-titre" },
                    { type: "text", content: "Un texte" },
                    { type: "highlight", content: "À retenir" },
                    { type: "list", items: ["Un", "Deux"] },
                    { type: "source", label: "Source externe", href: "https://exemple.org" },
                    { type: "callout", variant: "info", title: "Note", paragraphs: ["P1", "P2"] },
                    { type: "formula", result: "τ", numerator: "a", denominator: "b", legend: [{ symbol: "a", description: "le numérateur" }] },
                ]}
            />,
        );
        expect(screen.getByText("Sous-titre")).toBeInTheDocument();
        expect(screen.getByText("Un texte").tagName).toBe("P");
        expect(screen.getByText("À retenir")).toBeInTheDocument();
        expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toContain("Deux");
        const lien = screen.getByRole("link", { name: "Source externe" });
        expect(lien).toHaveAttribute("href", "https://exemple.org");
        expect(lien).toHaveAttribute("target", "_blank");
        expect(screen.getByText("P2")).toBeInTheDocument();
        expect(screen.getByText("le numérateur")).toBeInTheDocument();
    });

    it("kpi : flèche et libellé de tendance colorés selon le sens", () => {
        render(
            <BlockParagraphRenderer
                items={[
                    { type: "kpi", label: "Hausse", value: "10", trend: "up", trendLabel: "+2" },
                    { type: "kpi", label: "Baisse", value: "8", trend: "down", trendLabel: "-1" },
                    { type: "kpi", label: "Stable", value: "5", trend: "neutral" },
                    { type: "kpi", label: "Sans tendance", value: "3" },
                ]}
            />,
        );
        expect(screen.getByText("+2")).toHaveStyle({ color: "var(--accent)" });
        expect(screen.getByText("-1")).toHaveStyle({ color: "var(--accent-danger)" });
        expect(screen.getByText("Stable").parentElement!.querySelector("svg")).not.toBeNull();
        expect(screen.getByText("Sans tendance").parentElement!.querySelector("svg")).toBeNull();
    });

    it("accordéon : panneaux ouverts par défaut, formules sans cadre propre", () => {
        render(
            <BlockParagraphRenderer
                items={[{
                    type: "accordion",
                    defaultOpen: [0],
                    panels: [
                        { title: "Panneau 1", hint: "indice", items: [{ type: "formula", result: "x", numerator: "y", legend: [{ symbol: "y", description: "la valeur y" }] }] },
                        { title: "Panneau 2", items: [{ type: "text", content: "Contenu fermé" }] },
                    ],
                }]}
            />,
        );
        expect(screen.getByRole("button", { name: /Panneau 1/ })).toHaveAttribute("aria-expanded", "true");
        expect(screen.getByText("la valeur y")).toBeVisible();
        expect(screen.getByRole("button", { name: /Panneau 2/ })).toHaveAttribute("aria-expanded", "false");
    });
});

describe("BlockTableRenderer", () => {
    type Row = { id: string; nom: string; groupe: string };
    const rows: Row[] = Array.from({ length: 12 }, (_, i) => ({ id: String(i), nom: `Nom ${i}`, groupe: i % 2 ? "B" : "A" }));
    const base: TableConfig<Row> = {
        id: "t",
        columns: [{ id: "nom", header: "Nom", cell: (r) => r.nom }],
        getRowKey: (r) => r.id,
    };
    const renderTable = (config: TableConfig<Row>, data: Row[] | null = rows, loading = false) =>
        render(<BlockTableRenderer config={config as TableConfig} data={data} loading={loading} />);

    it("sans option : toutes les lignes, sans en-tête, filtre, export ni pagination", () => {
        const { container } = renderTable(base);
        expect(screen.getAllByText(/^Nom \d+$/)).toHaveLength(12);
        expect(container.querySelector(".chart-lib__header")).toBeNull();
        expect(screen.queryByTestId("filtres")).toBeNull();
        expect(screen.queryByRole("button", { name: "Suivant" })).toBeNull();
    });

    describe("sur téléphone", () => {
        beforeEach(() => { mockMatchMedia(390); });

        it("5 lignes par page par défaut, même sans pagination, avec la pagination pour atteindre le reste", () => {
            renderTable(base);
            expect(screen.getAllByText(/^Nom \d+$/)).toHaveLength(5);
            expect(screen.getByText(/Page 1 \/ 3/)).toBeInTheDocument();
            fireEvent.click(screen.getByRole("button", { name: "Suivant" }));
            expect(screen.getByText("Nom 5")).toBeInTheDocument();
        });

        it("pas de pagination quand tout tient en une page", () => {
            renderTable(base, rows.slice(0, 4));
            expect(screen.getAllByText(/^Nom \d+$/)).toHaveLength(4);
            expect(screen.queryByRole("button", { name: "Suivant" })).toBeNull();
        });

        it("mobilePageSize fixe la taille de page ; « all » garde le comportement du bureau", () => {
            const { unmount } = renderTable({ ...base, mobilePageSize: 8 });
            expect(screen.getAllByText(/^Nom \d+$/)).toHaveLength(8);
            unmount();

            renderTable({ ...base, mobilePageSize: "all" });
            expect(screen.getAllByText(/^Nom \d+$/)).toHaveLength(12);
            expect(screen.queryByRole("button", { name: "Suivant" })).toBeNull();
        });
    });

    it("vide : « Aucun résultat »", () => {
        renderTable({ ...base, title: "Titre", subtitle: "Sous-titre" }, null);
        expect(screen.getByText("Aucun résultat")).toBeInTheDocument();
        expect(screen.getByText("Titre")).toBeInTheDocument();
        expect(screen.getByText("Sous-titre")).toBeInTheDocument();
    });

    it("pagination locale : pages de pageSize lignes, boutons bornés", () => {
        renderTable({ ...base, pagination: { pageSize: 5 } });
        expect(screen.getAllByText(/^Nom \d+$/)).toHaveLength(5);
        expect(screen.getByText(/Page 1 \/ 3/)).toHaveTextContent("12 résultat(s)");

        fireEvent.click(screen.getByRole("button", { name: "Suivant" }));
        fireEvent.click(screen.getByRole("button", { name: "Suivant" }));
        expect(screen.getByText(/Page 3 \/ 3/)).toBeInTheDocument();
        expect(screen.getAllByText(/^Nom \d+$/)).toHaveLength(2);

        fireEvent.click(screen.getByRole("button", { name: "Précédent" }));
        expect(screen.getByText(/Page 2 \/ 3/)).toBeInTheDocument();
    });

    it("filtre : options de select calculées sur toutes les lignes ; une requête filtre et revient en page 1", () => {
        renderTable({
            ...base,
            pagination: {},
            filter: {
                applyMode: "auto",
                sortOptions: undefined,
                filterFields: [
                    { field: "groupe", label: "Groupe", type: "select" },
                    { field: "nom", label: "Nom", type: "string" },
                ],
                selectOptionsFromRows: {
                    groupe: (all) => [...new Set(all.map((r) => r.groupe))].map((g) => ({ value: g, label: g })),
                },
            },
        });
        expect(filterBar.props!.filterFields).toEqual([
            { field: "groupe", label: "Groupe", type: "select", selectOptions: [{ value: "A", label: "A" }, { value: "B", label: "B" }] },
            { field: "nom", label: "Nom", type: "string" },
        ]);

        fireEvent.click(screen.getByRole("button", { name: "Suivant" }));
        expect(screen.getByText(/Page 2 \/ 2/)).toBeInTheDocument();

        React.act(() => filterBar.props!.onQueryChange({ orderBy: [], where: { groupe: { equals: "A" } } }));
        expect(screen.getByText(/Page 1 \/ 1/)).toHaveTextContent("6 résultat(s)");
    });

    it("export : les lignes filtrées, options par défaut ou fournies", () => {
        const csvColumns = [{ header: "Nom", value: (r: Row) => r.nom }];
        const { unmount } = renderTable({ ...base, export: { filenameBase: "liste", csvColumns } });
        expect(screen.getByText("12 résultat(s)")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Exporter CSV" }));
        expect(exportRows).toHaveBeenCalledWith(rows, "csv", {
            filenameBase: "liste", csvColumns, delimiter: ";", includeBom: true, addDateSuffix: true,
        });
        unmount();

        renderTable({ ...base, export: { filenameBase: "liste", csvColumns, delimiter: ",", includeBom: false, addDateSuffix: false } });
        fireEvent.click(screen.getByRole("button", { name: "Exporter JSON" }));
        expect(exportRows).toHaveBeenLastCalledWith(rows, "json", {
            filenameBase: "liste", csvColumns, delimiter: ",", includeBom: false, addDateSuffix: false,
        });
    });
});

describe("BlockCardRenderer", () => {
    const renderCard = (displayType: CardConfig["displayType"], data: unknown, loading = false) =>
        render(<BlockCardRenderer renderers={SITE_CARDS} config={{ id: "c", displayType } as CardConfig} data={data as CardDataWrapper} loading={loading} />);

    it("chargement : squelette ; sans donnée : rien", () => {
        const { container, rerender } = renderCard("kpi-card", null, true);
        expect(container.querySelector('[aria-busy="true"]')).toHaveTextContent("Chargement…");
        rerender(<BlockCardRenderer renderers={SITE_CARDS} config={{ id: "c", displayType: "kpi-card" }} data={null} loading={false} />);
        expect(container).toBeEmptyDOMElement();
    });

    it("kpi, kpi-bar, liste et détail de score", () => {
        renderCard("kpi-card", { data: { value: 42, label: "Réponse" } });
        expect(screen.getByText("42")).toBeInTheDocument();
        expect(screen.getByText("Réponse")).toBeInTheDocument();

        renderCard("kpi-bar-card", { data: { title: "Barres", items: [{ label: "Item barre", value: 3 }], footer: "Pied" } });
        expect(screen.getByText("Item barre")).toBeInTheDocument();
        expect(screen.getByText("Pied")).toBeInTheDocument();

        renderCard("summary-list-card", { data: { title: "Résumé", items: [{ label: "Ligne", value: "v" }] } });
        expect(screen.getByText("Résumé")).toBeInTheDocument();

        renderCard("score-breakdown-card", { data: { title: "Détail", items: [{ label: "Présence", poids: 30, score: 72 }], footer: "Note" } });
        expect(screen.getByText("Présence")).toBeInTheDocument();
    });

    it("cartes de groupe et de député : thème du groupe, légende", () => {
        renderCard("group-card", { data: { code: "RN", caption: "Le plus grand" } });
        expect(screen.getByTestId("groupe")).toHaveTextContent(`RN:${RN}`);
        expect(screen.getByText("Le plus grand")).toBeInTheDocument();

        renderCard("group-card-pair", { data: { cards: [{ code: "RN" }, { code: "LFI" }] } });
        expect(screen.getAllByTestId("groupe")).toHaveLength(3);

        renderCard("depute-card", { data: { uid: "1", fullName: "Camille", groupeCode: "RN", age: 30 } });
        expect(screen.getByTestId("depute")).toHaveTextContent(`Camille:${RN}`);

        renderCard("depute-card-pair", { data: { cards: [
            { uid: "2", fullName: "Dominique", groupeCode: "RN", age: 40, caption: "Le plus âgé" },
            { uid: "3", fullName: "Alex", groupeCode: "RN", age: 20 },
        ] } });
        expect(screen.getAllByTestId("depute")).toHaveLength(3);
        expect(screen.getByText("Le plus âgé")).toBeInTheDocument();
    });
});

describe("BlockHemicycleRenderer", () => {
    const seat = { id: "1", key: "pour", color: "red", label: "Siège" };

    it("plan avec titre et taille des sièges ; sinon message de chargement ou d'absence", () => {
        const { rerender } = render(
            <BlockHemicycleRenderer config={{ id: "h", title: "Salle", seatScale: 1.3 }} data={{ seats: [seat], ariaLabel: "plan" }} loading={false} />,
        );
        expect(screen.getByTestId("plan")).toHaveTextContent("1:Salle:1.3");

        rerender(<BlockHemicycleRenderer config={{ id: "h" }} data={null} loading />);
        expect(screen.getByText("Chargement…")).toBeInTheDocument();
        rerender(<BlockHemicycleRenderer config={{ id: "h" }} data={{ seats: [], ariaLabel: "plan" }} loading={false} />);
        expect(screen.getByText("Plan de l'hémicycle indisponible pour ce scrutin.")).toBeInTheDocument();
    });
});

describe("BlockEntityChartRenderer", () => {
    const config = {
        id: "e",
        title: "Évolution",
        statDomain: "groupes" as const,
        statSlug: "participation-evolution-groupes",
        displayType: "line-multi" as const,
        variant: "parliament-group" as const,
        entityLabel: "Groupes affichés",
    };
    const entities = { entities: [{ code: "RN", label: "RN" }, { code: "LFI", label: "LFI" }] };

    it("stat inconnue : rien", () => {
        const { container } = render(<BlockEntityChartRenderer useEntityStat={useSiteEntityStat} StatChart={RenderStatChart} config={{ ...config, statSlug: "inconnue" }} data={entities} legislature={17} />);
        expect(container).toBeEmptyDOMElement();
    });

    it("un bouton par entité ; cliquer retire puis remet sa série, sans nouveau chargement", () => {
        statData.data = {
            shape: "multi-series",
            series: [
                { name: "RN", items: [{ label: "2024-01", value: 1 }] },
                { name: "LFI", items: [{ label: "2024-01", value: 2 }] },
            ],
        };
        render(<BlockEntityChartRenderer useEntityStat={useSiteEntityStat} StatChart={RenderStatChart} config={config} data={entities} legislature={17} />);
        expect(screen.getByText("Groupes affichés")).toBeInTheDocument();
        const series = () => (dernier("Line").series as { label: string }[]).map((s) => s.label);
        expect(series()).toEqual(["RN", "LFI"]);

        const bouton = screen.getByRole("button", { name: "RN" });
        expect(bouton).toHaveAttribute("aria-pressed", "true");
        fireEvent.click(bouton);
        expect(bouton).toHaveAttribute("aria-pressed", "false");
        expect(bouton).toHaveStyle({ opacity: "0.35" });
        expect(series()).toEqual(["LFI"]);

        fireEvent.click(bouton);
        expect(series()).toEqual(["RN", "LFI"]);
    });

    it("sans variant de groupe : boutons au style neutre ; pas encore de données : cadre de chargement", () => {
        statData.loading = true;
        render(<BlockEntityChartRenderer useEntityStat={useSiteEntityStat} StatChart={RenderStatChart} config={{ ...config, variant: undefined, entityLabel: undefined }} data={entities} legislature={17} />);
        const bouton = screen.getByRole("button", { name: "LFI" });
        expect(bouton).toHaveStyle({ backgroundColor: "var(--btn-primary-bg)" });
        fireEvent.click(bouton);
        expect(bouton).toHaveStyle({ backgroundColor: "var(--surface-3)", opacity: "0.5" });
        expect(screen.getByTestId("frame")).toHaveTextContent("Évolution");
    });
});

describe("BlockSectionRenderer", () => {
    const renderBlock = (block: SectionBlock, dataMap: Record<string, unknown> = {}, params: Record<string, unknown> = {}) =>
        render(<BlockSectionRenderer block={block} dataMap={dataMap as never} loading={false} params={params} />);

    it.each([
        [2, "sm:col-span-2"],
        [3, "sm:col-span-2 xl:col-span-3"],
        [4, "sm:col-span-2 xl:col-span-4"],
    ] as const)("colSpan %s → %s", (colSpan, classes) => {
        const { container } = renderBlock({ type: "paragraph", colSpan, items: [{ type: "text", content: "x" }] });
        expect(container.firstElementChild!.className).toBe(classes);
    });

    it("mobileCols 2 : colSpan 1 sur une demi-ligne, les autres sur la ligne entière", () => {
        const bloc = (colSpan?: 1 | 2): SectionBlock => ({ type: "paragraph", ...(colSpan && { colSpan }), items: [{ type: "text", content: "x" }] });
        const rendre = (colSpan?: 1 | 2) => render(
            <BlockSectionRenderer block={bloc(colSpan)} dataMap={{}} loading={false} params={{}} mobileCols={2} />,
        ).container.firstElementChild!.className;
        expect(rendre(1)).toBe("");
        expect(rendre(2)).toBe("col-span-2 sm:col-span-2");
        expect(rendre()).toBe("col-span-2");
    });

    it("paragraphe dynamique : rendu depuis la donnée de son dataId", () => {
        renderBlock(
            { type: "paragraph", dataId: "d", render: (d) => [{ type: "text", content: `Valeur ${(d as unknown as { n: number }).n}` }] },
            { d: { n: 7 } },
        );
        expect(screen.getByText("Valeur 7")).toBeInTheDocument();
    });

    it("graphique, tableau, hémicycle et carte : la donnée de leur id", () => {
        renderBlock({ type: "chart", config: { id: "g", title: "G", theme: "t", displayType: "pie" } }, { g: { data: [{ label: "A", value: 1 }] } });
        expect(dernier("Pie").data).toEqual([{ label: "A", value: 1 }]);

        renderBlock({ type: "table", id: "t", columns: [{ id: "c", header: "C", cell: (r) => (r as { v: string }).v }], getRowKey: (r) => (r as { v: string }).v }, { t: [{ v: "ligne" }] });
        expect(screen.getByText("ligne")).toBeInTheDocument();

        renderBlock({ type: "hemicycle", config: { id: "h" } }, { h: { seats: [{ id: "1", key: "k", color: "c", label: "l" }], ariaLabel: "a" } });
        expect(screen.getByTestId("plan")).toHaveTextContent("1:");

        renderBlock({ type: "card", config: { id: "k", displayType: "kpi-card" } }, { k: { data: { value: 3, label: "KPI" } } });
        expect(screen.getByText("KPI")).toBeInTheDocument();
    });

    it("graphique d'entités : la législature des paramètres de la section", () => {
        statData.data = { shape: "multi-series", series: [] };
        renderBlock(
            { type: "entity-chart", config: { id: "e", title: "E", statDomain: "groupes", statSlug: "participation-evolution-groupes", displayType: "bar-multi" } },
            { e: { entities: [{ code: "X", label: "Entité X" }] } },
            { legislature: 17 },
        );
        expect(screen.getByRole("button", { name: "Entité X" })).toBeInTheDocument();
        expect(dernier("Bar").title).toBe("E");
    });

    it("formules sous le bloc, dans des panneaux fermés ; bloc `formulas` seul", () => {
        const formula = { result: "r", numerator: "n", legend: [{ symbol: "n", description: "desc" }] };
        const { container } = renderBlock({
            type: "paragraph",
            items: [{ type: "text", content: "Texte" }],
            formulas: [{ ...formula, label: "Taux" }, formula],
        });
        expect(container.firstElementChild).toHaveClass("flex", "flex-col", "gap-2");
        expect(screen.getByRole("button", { name: /Calcul : Taux/ })).toHaveAttribute("aria-expanded", "false");
        expect(screen.getByRole("button", { name: /Méthode de calcul/ })).toBeInTheDocument();

        renderBlock({ type: "formulas", colSpan: 4, formulas: [formula] });
        expect(screen.getAllByRole("button", { name: /Méthode de calcul/ })).toHaveLength(2);
    });

    it("bientôt avec une mention personnalisée", () => {
        renderBlock({ type: "paragraph", items: [{ type: "text", content: "Texte" }], bientot: "En préparation" });
        expect(screen.getByRole("status")).toHaveTextContent("En préparation");
    });
});
