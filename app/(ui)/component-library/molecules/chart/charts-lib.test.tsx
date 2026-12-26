import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";

// @mui/x-charts est en ESM : chaque graphique est remplacé par un relevé de ses props.
type Props = Record<string, unknown> & { children?: React.ReactNode };
const props: Record<string, Props> = {};
const stub = (name: string) =>
    function Stub(p: Props) {
        props[name] = p;
        return <svg data-testid={name}>{p.children}</svg>;
    };
jest.mock("@mui/x-charts/BarChart", () => ({ BarChart: stub("BarChart") }));
jest.mock("@mui/x-charts/LineChart", () => ({ LineChart: stub("LineChart") }));
jest.mock("@mui/x-charts/PieChart", () => ({ PieChart: stub("PieChart") }));
jest.mock("@mui/x-charts/RadarChart", () => ({ RadarChart: stub("RadarChart") }));
jest.mock("@mui/x-charts/ChartsReferenceLine", () => ({
    ChartsReferenceLine: ({ x, label }: { x: string; label: string }) => <text data-testid="repere">{`${x}:${label}`}</text>,
}));
jest.mock("@mui/x-charts/hooks", () => ({
    useRotationAxis: () => ({ scale: (axe: string) => ({ A: 0, B: Math.PI / 2, C: Math.PI, D: -Math.PI / 2 })[axe] ?? 0 }),
    useRadiusAxes: () => ({ radiusAxis: { A: { scale: { range: () => [0, 100] } } } }),
    useDrawingArea: () => ({ left: 0, top: 0, width: 200, height: 200 }),
}));

import { BarChartLib } from "@/app/(ui)/component-library/molecules/chart/bar-chart/bar-chart-lib";
import { StackedBarChartLib } from "@/app/(ui)/component-library/molecules/chart/bar-chart/stacked-bar-chart-lib";
import { LineChartLib } from "@/app/(ui)/component-library/molecules/chart/line-chart/line-chart-lib";
import { DashedLineChartLib } from "@/app/(ui)/component-library/molecules/chart/line-chart/dashed-line-chart-lib";
import { PieChartLib } from "@/app/(ui)/component-library/molecules/chart/pie-chart/pie-chart-lib";
import { DonutChartLib } from "@/app/(ui)/component-library/molecules/chart/pie-chart/donut-chart-lib";
import { RadarChartLib } from "@/app/(ui)/component-library/molecules/chart/radar-chart/radar-chart-lib";
import { defaultChartColors } from "@/app/(ui)/component-library/molecules/chart/theme/chart-default-theme";
import { LanaUIProvider } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";

const COULEURS: Record<string, string> = { Alpha: "var(--equipe-alpha)", Beta: "var(--equipe-beta)" };
const parLibelle = (label: string) => COULEURS[label];

type Axe = { colorMap?: { values: string[]; colors: string[]; unknownColor: string }; data?: string[]; dataKey?: string };
type Serie = { dataKey?: string; label?: string; color?: string; stack?: string; data?: unknown };
const axeX = (chart: string) => (props[chart]!.xAxis as Axe[])[0]!;
// Sans les formateurs, vérifiés à part.
const series = (chart: string) => (props[chart]!.series as (Serie & { valueFormatter?: unknown })[]).map((s): Serie => Object.fromEntries(Object.entries(s).filter(([key]) => key !== "valueFormatter")));

beforeEach(() => {
    for (const k of Object.keys(props)) delete props[k];
});

describe("ChartContainerLib (via les graphiques)", () => {
    it("chargement, vide (libellé par défaut ou fourni), titre, sous-titre et className", () => {
        const { rerender, container } = render(<BarChartLib data={[]} loading title="Titre" subtitle="Sous-titre" className="ma-classe" />);
        expect(screen.getByText("Chargement…")).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Titre" })).toBeInTheDocument();
        expect(screen.getByText("Sous-titre")).toBeInTheDocument();
        expect(container.firstChild).toHaveClass("chart-lib", "ma-classe");
        expect(screen.queryByTestId("BarChart")).toBeNull();

        rerender(<BarChartLib data={[]} />);
        expect(screen.getByText("Aucune donnée")).toBeInTheDocument();

        rerender(<BarChartLib data={[]} emptyLabel="Rien ici" />);
        expect(screen.getByText("Rien ici")).toBeInTheDocument();
    });

    it("les libellés suivent le provider", () => {
        render(
            <LanaUIProvider labels={{ common: { loading: "Loading", noData: "No data" } }}>
                <BarChartLib data={[]} loading />
                <LineChartLib data={[]} />
            </LanaUIProvider>,
        );
        expect(screen.getByText("Loading")).toBeInTheDocument();
        expect(screen.getByText("No data")).toBeInTheDocument();
    });
});

describe("BarChartLib", () => {
    const data = [{ label: "Alpha", value: 3 }, { label: "Gamma", value: 2 }];

    it("une série sans colorByLabel : palette, légende affichée, série « Valeur » ou titre", () => {
        const { rerender, container } = render(<BarChartLib data={data} />);
        expect(props.BarChart!.colors).toBe(defaultChartColors);
        expect(axeX("BarChart").colorMap).toBeUndefined();
        // Légende HTML hors du corps à hauteur fixe, jamais celle de MUI (elle rognait l'axe des x).
        expect(props.BarChart!.hideLegend).toBe(true);
        expect(container.querySelector(".chart-legend-lib")).not.toBeNull();
        expect(series("BarChart")).toEqual([{ dataKey: "value", label: "Valeur" }]);

        rerender(<BarChartLib data={data} title="Effectifs" />);
        expect(series("BarChart")).toEqual([{ dataKey: "value", label: "Effectifs" }]);
    });

    it("une série avec colorByLabel : une couleur par barre (palette à défaut), sans légende", () => {
        const { container } = render(<BarChartLib data={data} colorByLabel={parLibelle} />);
        expect(container.querySelector(".chart-legend-lib")).toBeNull();
        expect(axeX("BarChart").colorMap).toEqual({
            type: "ordinal",
            values: ["Alpha", "Gamma"],
            colors: ["var(--equipe-alpha)", defaultChartColors[1]],
            unknownColor: defaultChartColors[0],
        });
        expect(props.BarChart!.hideLegend).toBe(true);
    });

    it("plusieurs séries : couleur imposée, sinon celle du libellé, sinon aucune (palette de MUI)", () => {
        const { container } = render(
            <BarChartLib
                data={[{ label: "2024", a: 1, b: 2, c: 3 }]}
                colorByLabel={parLibelle}
                series={[
                    { dataKey: "a", label: "Alpha", color: "red" },
                    { dataKey: "b", label: "Beta" },
                    { dataKey: "c", label: "Autre", stack: "s" },
                ]}
            />,
        );
        expect(series("BarChart")).toEqual([
            { dataKey: "a", label: "Alpha", color: "red" },
            { dataKey: "b", label: "Beta", color: "var(--equipe-beta)" },
            { dataKey: "c", label: "Autre", stack: "s" },
        ]);
        expect(axeX("BarChart").colorMap).toBeUndefined();
        expect(props.BarChart!.hideLegend).toBe(true);
        const items = [...container.querySelectorAll(".chart-legend-lib__label")].map((e) => e.textContent);
        expect(items).toEqual(["Alpha", "Beta", "Autre"]);
    });
});

describe("StackedBarChartLib", () => {
    it("empile toutes les séries et garde leur couleur", () => {
        render(
            <StackedBarChartLib
                data={[{ label: "X", pour: 1, contre: 2 }]}
                series={[{ dataKey: "pour", label: "Pour", color: "green" }, { dataKey: "contre", label: "Contre" }]}
            />,
        );
        expect(props.BarChart!.colors).toBe(defaultChartColors);
        expect(series("BarChart")).toEqual([
            { dataKey: "pour", label: "Pour", stack: "total", color: "green" },
            { dataKey: "contre", label: "Contre", stack: "total" },
        ]);
    });

    it("vide sans ligne ou sans série", () => {
        const { rerender } = render(<StackedBarChartLib data={[]} series={[{ dataKey: "a", label: "A" }]} />);
        expect(screen.getByText("Aucune donnée")).toBeInTheDocument();
        rerender(<StackedBarChartLib data={[{ label: "X", a: 1 }]} series={[]} emptyLabel="Pas de série" />);
        expect(screen.getByText("Pas de série")).toBeInTheDocument();
    });
});

describe.each([
    ["LineChartLib", LineChartLib],
    ["DashedLineChartLib", DashedLineChartLib],
] as const)("%s", (_nom, Chart) => {
    const data = [{ label: "2024-01", value: 1 }, { label: "2024-02", value: 4 }];

    it("une série : valeurs en data, axe en data, couleur fournie ou palette", () => {
        const { rerender } = render(<Chart data={data} />);
        expect(props.LineChart!.dataset).toBeUndefined();
        expect(props.LineChart!.colors).toBe(defaultChartColors);
        expect(axeX("LineChart").data).toEqual(["2024-01", "2024-02"]);
        expect(series("LineChart")).toEqual([{ data: [1, 4], label: "Valeur" }]);

        rerender(<Chart data={data} title="Taux" color="var(--equipe-alpha)" />);
        expect(series("LineChart")).toEqual([{ data: [1, 4], label: "Taux", color: "var(--equipe-alpha)" }]);
    });

    it("plusieurs séries : dataset, axe par dataKey, couleur imposée puis colorByLabel", () => {
        const rows = [{ label: "2024-01", a: 1, b: 2, c: 3 }];
        render(
            <Chart
                data={rows}
                colorByLabel={parLibelle}
                series={[
                    { dataKey: "a", label: "Alpha", color: "red" },
                    { dataKey: "b", label: "Beta" },
                    { dataKey: "c", label: "Autre" },
                ]}
            />,
        );
        expect(props.LineChart!.dataset).toBe(rows);
        expect(axeX("LineChart").dataKey).toBe("label");
        expect(series("LineChart")).toEqual([
            { dataKey: "a", label: "Alpha", color: "red" },
            { dataKey: "b", label: "Beta", color: "var(--equipe-beta)" },
            { dataKey: "c", label: "Autre" },
        ]);
    });
});

describe("LineChartLib : repères", () => {
    it("seuls les repères placés sur l'axe sont dessinés", () => {
        render(
            <LineChartLib
                data={[{ label: "2024-01", value: 1 }, { label: "2024-02", value: 2 }]}
                markers={[{ at: "2024-02", label: "Nouvelle version" }, { at: "2030-01", label: "Hors axe" }]}
            />,
        );
        expect(screen.getAllByTestId("repere").map((r) => r.textContent)).toEqual(["2024-02:Nouvelle version"]);
    });
});

describe.each([
    ["PieChartLib", PieChartLib],
    ["DonutChartLib", DonutChartLib],
] as const)("%s", (_nom, Chart) => {
    const data = [
        { id: 1, label: "Alpha", value: 3 },
        { id: 2, label: "Gamma", value: 2, color: "pink" },
        { id: 3, label: "Delta", value: 1 },
    ];

    it("couleur de chaque part : imposée, sinon libellé, sinon palette ; légende cliquable", () => {
        render(<Chart data={data} colorByLabel={parLibelle} />);
        const parts = (props.PieChart!.series as { data: { label: string; color: string }[] }[])[0]!.data;
        expect(parts.map((p) => p.color)).toEqual(["var(--equipe-alpha)", "pink", defaultChartColors[2]]);
        expect(props.PieChart!.hideLegend).toBe(true);
        expect(screen.getByText("Alpha")).toBeInTheDocument();
    });

    it("sans colorByLabel : la palette dans l'ordre ; showLegend=false retire la légende", () => {
        render(<Chart data={data} showLegend={false} />);
        const parts = (props.PieChart!.series as { data: { color: string }[] }[])[0]!.data;
        expect(parts.map((p) => p.color)).toEqual([defaultChartColors[0], "pink", defaultChartColors[2]]);
        expect(screen.queryByText("Alpha")).toBeNull();
    });

    it("vide", () => {
        render(<Chart data={[]} />);
        expect(screen.getByText("Aucune donnée")).toBeInTheDocument();
    });
});

describe("nombres des axes et des infobulles", () => {
    type WithFormatter = { valueFormatter: (v: unknown) => string };
    const formatterOf = (chart: string, prop: "series" | "yAxis") => (props[chart]![prop] as WithFormatter[])[0]!.valueFormatter;
    const data = [{ label: "2024-01", value: 8000 }];

    it.each([
        ["BarChartLib", "BarChart", <BarChartLib key="b" data={data} />],
        ["StackedBarChartLib", "BarChart", <StackedBarChartLib key="s" data={data} series={[{ dataKey: "value", label: "A" }]} />],
        ["LineChartLib", "LineChart", <LineChartLib key="l" data={data} />],
        ["DashedLineChartLib", "LineChart", <DashedLineChartLib key="d" data={data} />],
    ])("%s : axe et infobulle en français, valeur absente vide", (_nom, chart, element) => {
        render(element);
        for (const format of [formatterOf(chart, "yAxis"), formatterOf(chart, "series")]) {
            expect(format(8000).replace(/\s/g, " ")).toBe("8 000");
            expect(format(null)).toBe("");
        }
    });

    it.each([
        ["PieChartLib", PieChartLib],
        ["DonutChartLib", DonutChartLib],
    ] as const)("%s : infobulle en français", (_nom, Chart) => {
        render(<Chart data={[{ id: 1, label: "Alpha", value: 8000 }]} />);
        expect(formatterOf("PieChart", "series")({ value: 8000 }).replace(/\s/g, " ")).toBe("8 000");
    });

    it("suivent la locale du provider", () => {
        render(
            <LanaUIProvider locale="en-US">
                <BarChartLib data={data} />
            </LanaUIProvider>,
        );
        expect(formatterOf("BarChart", "yAxis")(8000)).toBe("8,000");
    });
});

describe("RadarChartLib", () => {
    const axes = ["A", "B", "C", "D"];
    const radarSeries = [
        { id: "a", label: "Alpha", data: [100, 50, 20, 10] },
        { id: "b", label: "Beta", data: [50, 100, 30, 0] },
        { id: "z", label: "Zeta", data: [1, 2, 3, 4], color: "black" },
    ];
    type RadarSerie = { id: string; color: string; valueFormatter: (v: number | null) => string };
    const radar = () => props.RadarChart!.series as RadarSerie[];

    it("couleurs : imposée, sinon colorByLabel, sinon palette ; légende simple", () => {
        render(<RadarChartLib axes={axes} series={radarSeries} colorByLabel={parLibelle} />);
        expect(radar().map((s) => [s.id, s.color])).toEqual([
            ["a", "var(--equipe-alpha)"],
            ["b", "var(--equipe-beta)"],
            ["z", "black"],
        ]);
        expect(screen.getByText("Zeta")).toBeInTheDocument();
        expect((props.RadarChart!.radar as { labelFormatter?: unknown }).labelFormatter).toBeUndefined();
    });

    it("valeurs formatées selon la locale (provider ou prop), avec l'unité", () => {
        const { rerender } = render(<RadarChartLib axes={axes} series={radarSeries} valueSuffix="%" />);
        expect(radar()[0]!.valueFormatter(12.34)).toBe("12,3 %");
        expect(radar()[0]!.valueFormatter(null)).toBe("—");

        rerender(<RadarChartLib axes={axes} series={radarSeries} locale="en-US" />);
        expect(radar()[0]!.valueFormatter(1234.56)).toBe("1,234.6");

        rerender(
            <LanaUIProvider locale="en-US">
                <RadarChartLib axes={axes} series={radarSeries} />
            </LanaUIProvider>,
        );
        expect(radar()[0]!.valueFormatter(12.34)).toBe("12.3");
    });

    it("moins de trois axes : vide", () => {
        render(<RadarChartLib axes={["A", "B"]} series={radarSeries} />);
        expect(screen.getByText("Aucune donnée")).toBeInTheDocument();
    });

    it("sélection : puces avec le libellé par défaut, bascule d'une série", () => {
        render(<RadarChartLib axes={axes} series={radarSeries} selectable defaultSelected={["a"]} maxSelected={2} />);
        expect(screen.getByRole("group", { name: "Afficher" })).toBeInTheDocument();
        expect(radar().map((s) => s.id)).toEqual(["a"]);

        fireEvent.click(screen.getByRole("button", { name: "Beta" }));
        expect(radar().map((s) => s.id)).toEqual(["a", "b"]);
        expect(screen.getByRole("button", { name: "Beta" })).toHaveAttribute("aria-pressed", "true");
    });

    it("axes colorés : couleur de la série du même libellé, sinon colorByLabel, sinon le texte des axes", () => {
        render(
            <RadarChartLib
                axes={["Alpha", "Beta", "Zeta", "Inconnu"]}
                series={radarSeries}
                colorByLabel={(l) => (l === "Beta" ? "var(--equipe-beta)" : undefined)}
                coloredAxes
                selectLabel="Choisir"
            />,
        );
        const formatter = (props.RadarChart!.radar as { labelFormatter: (n: string, o: { location: string }) => string }).labelFormatter;
        expect(formatter("Alpha", { location: "tick" })).toBe("");
        expect(formatter("Alpha", { location: "tooltip" })).toBe("Alpha");

        const libelles = screen.getByTestId("RadarChart").querySelectorAll("text");
        expect([...libelles].map((t) => t.textContent)).toEqual(["● Alpha", "● Beta", "● Zeta", "● Inconnu"]);
        expect((libelles[0] as SVGTextElement).style.fill).toBe(defaultChartColors[0]);
        expect((libelles[1] as SVGTextElement).style.fill).toBe("var(--equipe-beta)");
        expect((libelles[2] as SVGTextElement).style.fill).toBe("black");
    });
});
