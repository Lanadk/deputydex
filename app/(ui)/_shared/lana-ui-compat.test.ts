import type * as App from "@/app/_shared/filtering/filter-bar.types";
import type * as Lib from "@/app/(ui)/component-library/_core/filtering/filter-bar.types";
import type { ExportFormat as AppExportFormat } from "@/app/_shared/export/export.types";
import type { ExportFormat as LibExportFormat } from "@/app/(ui)/component-library/_core/export/export.types";
import type { CsvColumn as AppCsvColumn } from "@/app/_shared/export/csv";
import type { CsvColumn as LibCsvColumn } from "@/app/(ui)/component-library/_core/export/csv";

// La lib a ses propres types de filtre et d'export ; le serveur garde les siens
// (le domaine ne dépend pas de l'UI). Ce test casse `tsc` si les deux divergent.
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Expect<T extends true> = T;

export type Checks = [
    Expect<Equal<App.SortDirection, Lib.SortDirection>>,
    Expect<Equal<App.ApplyMode, Lib.ApplyMode>>,
    Expect<Equal<App.SortOption, Lib.SortOption>>,
    Expect<Equal<App.FilterField, Lib.FilterField>>,
    Expect<Equal<App.ActiveFieldFilter, Lib.ActiveFieldFilter>>,
    Expect<Equal<App.FilterBarQuery, Lib.FilterBarQuery>>,
    Expect<Equal<AppExportFormat, LibExportFormat>>,
    Expect<Equal<AppCsvColumn<{ a: string }>, LibCsvColumn<{ a: string }>>>,
];

it("les types de filtre et d'export du front et de la lib sont identiques (vérifié par tsc)", () => {
    expect(true).toBe(true);
});
