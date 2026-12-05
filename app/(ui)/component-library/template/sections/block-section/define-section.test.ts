import {defineSection} from "@/app/(ui)/component-library/template/sections/block-section/define-section";
import {CardConfig} from "@/app/(ui)/component-library/template/sections/block-section/card-config.types";
import {ChartConfig} from "@/app/(ui)/component-library/template/sections/block-section/chart-config.types";
import {TableConfig} from "@/app/(ui)/component-library/template/sections/block-section/table-config.types";

type Row = { nom: string };

const base = {label: "S", icon: () => null, cols: 4} as const;

const kpi = {id: "kpi", displayType: "kpi-card"} as const satisfies CardConfig;
const bar = {id: "bar", displayType: "bar", title: "Bar", theme: "t"} as const satisfies ChartConfig;
const rows: Omit<TableConfig<Row>, "id"> = {columns: [{id: "nom", header: "Nom", cell: (r) => r.nom}], getRowKey: (r) => r.nom};

const fetchData = async ({code}: { code: string }) => ({
    kpi: {data: {value: "12", label: "Membres"}},
    bar: {data: [{label: "A", value: 1}]},
    lignes: [{nom: "Dupont"}],
    note: {code},
});

describe("defineSection", () => {
    it("returns a PageSection whose gatewayFn is the fetch, called with the page params", async () => {
        const section = defineSection({
            id: "s",
            ...base,
            fetch: fetchData,
            blocks: [{type: "card", config: kpi}],
        });

        expect(section.blocks).toEqual([{type: "card", config: kpi}]);
        await expect(section.gatewayFn!({code: "SOC"})).resolves.toMatchObject({kpi: {data: {value: "12"}}, note: {code: "SOC"}});
    });

    it("leaves gatewayFn and actions out of a static section", () => {
        const section = defineSection({id: "s", ...base, blocks: [{type: "paragraph", items: []}]});

        expect(section).not.toHaveProperty("gatewayFn");
        expect(section).not.toHaveProperty("actions");
    });

    it("passes the typed data of its block to a paragraph render", () => {
        const section = defineSection({
            id: "s",
            ...base,
            fetch: fetchData,
            blocks: [{type: "paragraph", dataId: "note", render: (data) => [{type: "text", content: data?.code ?? ""}]}],
        });

        const block = section.blocks[0] as { render: (data: unknown) => unknown };
        expect(block.render({code: "NI"})).toEqual([{type: "text", content: "NI"}]);
    });

    it("rejects at compile time a block that does not match the fetched data", () => {
        defineSection({
            id: "s",
            ...base,
            fetch: fetchData,
            blocks: [
                {type: "card", config: kpi},
                {type: "chart", config: bar},
                {type: "table", ...rows, id: "lignes"},
                // @ts-expect-error id sans donnée dans fetch
                {type: "card", config: {id: "absent", displayType: "kpi-card"}},
                // @ts-expect-error la donnée de "bar" n'a pas la forme d'une carte KPI
                {type: "card", config: {id: "bar", displayType: "kpi-card"}},
                // @ts-expect-error une table ne peut pas lire une donnée qui n'est pas une liste
                {type: "table", ...rows, id: "kpi"},
                // @ts-expect-error render reçoit la donnée de "note", sans propriété "absente"
                {type: "paragraph", dataId: "note", render: (data) => [{type: "text", content: data?.absente}]},
            ],
        });
        expect(true).toBe(true);
    });

    it("types the params of onActivityClick from those of fetch", () => {
        defineSection({
            id: "s",
            ...base,
            fetch: fetchData,
            blocks: [],
            actions: {
                onActivityClick: ({date, code}) => {
                    const checked: [string, string] = [date, code];
                    void checked;
                },
            },
        });
        defineSection({
            id: "s",
            ...base,
            fetch: fetchData,
            blocks: [],
            actions: {
                // @ts-expect-error "legislature" n'est pas un param de fetch
                onActivityClick: ({legislature}) => void legislature,
            },
        });
        expect(true).toBe(true);
    });

    it("types the params of an expandable-card-list loadItems from those of fetch", () => {
        const list = {
            getSearchText: (r: Row) => r.nom,
            getRowKey: (r: Row) => r.nom,
            toCard: (r: Row) => ({title: r.nom, itemsLabel: "amendements"}),
        };
        defineSection({
            id: "s",
            ...base,
            fetch: fetchData,
            blocks: [
                {type: "expandable-card-list", config: {id: "lignes", ...list, loadItems: async (r, {code}) => [{id: `${code}-${r.nom}`, label: r.nom}]}},
                // @ts-expect-error "legislature" n'est pas un param de fetch
                {type: "expandable-card-list", config: {id: "lignes", ...list, loadItems: async (_r, {legislature}) => [{id: String(legislature), label: ""}]}},
            ],
        });
        expect(true).toBe(true);
    });
});
