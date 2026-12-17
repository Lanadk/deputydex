import { exportRows } from "@/app/(ui)/component-library/_core/export/export-rows";

type Row = { nom: string; age: number };
const rows: Row[] = [{ nom: "Alex", age: 30 }, { nom: "Sam", age: 40 }];
const csvColumns = [
    { header: "Nom", value: (r: Row) => r.nom },
    { header: "Âge", value: (r: Row) => r.age },
];

// Blob de jsdom sans text() : le contenu passé au constructeur est relevé.
class BlobReleve extends Blob {
    readonly contenu: string;
    constructor(parts?: BlobPart[], options?: BlobPropertyBag) {
        super(parts, options);
        this.contenu = (parts ?? []).join("");
    }
}
const BlobOriginal = global.Blob;

describe("exportRows", () => {
    let blobs: BlobReleve[];
    let downloads: string[];

    beforeEach(() => {
        blobs = [];
        downloads = [];
        global.Blob = BlobReleve;
        URL.createObjectURL = jest.fn((blob: Blob) => {
            blobs.push(blob as BlobReleve);
            return "blob:fichier";
        });
        URL.revokeObjectURL = jest.fn();
        jest.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
            downloads.push(this.download);
        });
        jest.useFakeTimers().setSystemTime(new Date("2026-03-04T10:00:00Z"));
    });

    afterEach(() => {
        global.Blob = BlobOriginal;
        jest.useRealTimers();
        jest.restoreAllMocks();
    });

    it("JSON indenté par défaut, suffixé de la date, lien retiré et URL libérée", () => {
        exportRows(rows, "json", { filenameBase: "liste" });

        expect(downloads).toEqual(["liste_2026-03-04.json"]);
        expect(blobs[0]!.type).toBe("application/json;charset=utf-8");
        expect(blobs[0]!.contenu).toBe(JSON.stringify(rows, null, 2));
        expect(document.querySelector("a")).toBeNull();
        expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:fichier");
    });

    it("JSON compact, sans date", () => {
        exportRows(rows, "json", { filenameBase: "liste", jsonPretty: false, addDateSuffix: false });

        expect(downloads).toEqual(["liste.json"]);
        expect(blobs[0]!.contenu).toBe(JSON.stringify(rows));
    });

    it("CSV : « ; » et BOM par défaut, ou séparateur fourni sans BOM", () => {
        exportRows(rows, "csv", { filenameBase: "liste", csvColumns, addDateSuffix: false });
        expect(downloads).toEqual(["liste.csv"]);
        expect(blobs[0]!.type).toBe("text/csv;charset=utf-8");
        expect(blobs[0]!.contenu.startsWith("\uFEFFNom;Âge")).toBe(true);

        exportRows(rows, "csv", { filenameBase: "liste", csvColumns, delimiter: ",", includeBom: false });
        expect(downloads[1]).toBe("liste_2026-03-04.csv");
        expect(blobs[1]!.contenu.startsWith("Nom,Âge")).toBe(true);
    });

    it("CSV sans colonnes : erreur", () => {
        expect(() => exportRows(rows, "csv", { filenameBase: "liste" })).toThrow('"csvColumns" is required');
        expect(() => exportRows(rows, "csv", { filenameBase: "liste", csvColumns: [] })).toThrow('"csvColumns" is required');
        expect(downloads).toEqual([]);
    });
});
