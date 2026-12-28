/** @jest-environment jsdom */
import { readdirSync } from "fs";
import path from "path";
import { AUSSI_AFFICHES, METHODOLOGIES_A_VENIR } from "@/app/(ui)/components/methodologie/a-venir";

const UI = path.join(process.cwd(), "app", "(ui)");
const CATALOGUE = path.join(process.cwd(), "app", "domains", "statistics", "references");

/** Des listes de données brutes : rien n'y est calculé. */
const SANS_METHODOLOGIE = ["depute:depute-mandats-table", "depute:depute-recent-votes-table", "groupe:groupe-members-table", "scrutin:scrutin-votes-table"];
const BLOCS_SANS_CHIFFRE = ["paragraph", "formulas", "expandable-card-list"];

const fichiers = (dossier: string): string[] => readdirSync(dossier, { withFileTypes: true })
    .flatMap((f) => (f.isDirectory() ? fichiers(path.join(dossier, f.name)) : [path.join(dossier, f.name)]));

const PAGES: [prefixe: string, dossier: string][] = [["depute", "deputes"], ["groupe", "groupes"], ["scrutin", "scrutins"], ["stats", "statistics"]];

function blocsDuSite(): string[] {
    return PAGES.flatMap(([prefixe, dossier]) => fichiers(path.join(UI, "(views)", "(db)", dossier))
        .filter((f) => /\.sections\.tsx?$/.test(f) || (prefixe === "scrutin" && f.endsWith("config.ts")))
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        .flatMap((f) => Object.values(require(f) as Record<string, unknown>).flat())
        .flatMap((section) => (section as { blocks?: { type: string; id?: string; config?: { id: string } }[] })?.blocks ?? [])
        .filter((bloc) => !BLOCS_SANS_CHIFFRE.includes(bloc.type))
        .map((bloc) => `${prefixe}:${bloc.config?.id ?? bloc.id}`));
}

function statistiquesDuCatalogue(): string[] {
    const ids: string[] = [];
    const visiter = (valeur: unknown) => {
        if (!valeur || typeof valeur !== "object") return;
        const stat = valeur as { id?: unknown; title?: unknown };
        if (typeof stat.id === "string" && typeof stat.title === "string") ids.push(stat.id);
        else Object.values(valeur).forEach(visiter);
    };
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    fichiers(CATALOGUE).filter((f) => f.endsWith(".stats.ts")).forEach((f) => Object.values(require(f) as object).forEach(visiter));
    return ids;
}

describe("couverture des méthodologies", () => {
    const affiches = [...new Set([...blocsDuSite(), ...statistiquesDuCatalogue()])];
    const couverts = [...Object.values(AUSSI_AFFICHES).flat(), ...METHODOLOGIES_A_VENIR.flatMap((m) => m.sources)];

    it("couvre tous les graphiques, chiffres clés, tableaux et statistiques du site", () => {
        expect(affiches.filter((cle) => !couverts.includes(cle) && !SANS_METHODOLOGIE.includes(cle))).toEqual([]);
    });

    it("ne compte aucun d'eux deux fois", () => {
        expect(couverts.filter((cle, i) => couverts.indexOf(cle) !== i)).toEqual([]);
    });

    it("ne cite rien qui n'existe plus", () => {
        expect(couverts.filter((cle) => !affiches.includes(cle))).toEqual([]);
    });
});
