import { IDebatsRepository } from "@/app/domains/debats/repositories/IDebatsRepository";
import { getInterventionDebatUseCase } from "@/app/domains/debats/use-cases/get-intervention-debat.use-case";
import { getDebatsUseCase } from "@/app/domains/debats/use-cases/get-debats.use-case";
import { getDeputeDebatsUseCase } from "@/app/domains/debats/use-cases/get-depute-debats.use-case";
import { getParolesUseCase } from "@/app/domains/debats/use-cases/get-paroles.use-case";
import { parseDebatsFilters } from "@/app/domains/debats/filters/debats.filters";

const repository = (over: Partial<IDebatsRepository> = {}): IDebatsRepository => ({
    getDebatsPage: jest.fn().mockResolvedValue({ rows: [], total: 0 }),
    getParagraphes: jest.fn().mockResolvedValue([]),
    getDeputeDebats: jest.fn().mockResolvedValue([]),
    getDebat: jest.fn().mockResolvedValue(null),
    getInterventionDebat: jest.fn().mockResolvedValue(null),
    getPrisesDeParoleCamps: jest.fn().mockResolvedValue([]),
    getPrisesDeParoleOrateurs: jest.fn().mockResolvedValue([]),
    ...over,
});

const debat = (id: string, jour: string) => ({ debat_id: id, jour: new Date(jour), titre: id, prises_de_parole: 2, orateurs: null, principaux_orateurs: null });
const paragraphe = (id: string, uid: string, texte: string) => ({ id, acteur_uid: uid, orateurs_libelle: uid, texte, photo_path: null, groupe_code: null, qualite: null, rubrique: null });

describe("débats", () => {
    it("retrouve le débat d'une intervention, ou dit qu'elle est inconnue", async () => {
        const found = repository({ getInterventionDebat: jest.fn().mockResolvedValue({ debat_id: "CR1-3", legislature: 17 }) });

        expect(await getInterventionDebatUseCase(found, "10")).toEqual({ success: true, data: { id: "CR1-3", legislature: 17 } });
        expect(await getInterventionDebatUseCase(repository(), "10")).toEqual({ success: false, error: "NOT_FOUND" });
    });

    it("pagine la liste", async () => {
        const result = await getDebatsUseCase(
            repository({ getDebatsPage: jest.fn().mockResolvedValue({ rows: [debat("a", "2026-12-01")], total: 41 }) }),
            parseDebatsFilters(17, { page: "2", q: "  Été " })
        );

        expect(result).toMatchObject({ data: { page: 2, pageCount: 4, total: 41, items: [{ id: "a", jour: "2026-12-01" }] } });
    });

    it("range les débats d'un député du plus récent au plus ancien", async () => {
        const result = await getDeputeDebatsUseCase(repository({
            getDeputeDebats: jest.fn().mockResolvedValue([debat("vieux", "2025-01-01"), debat("neuf", "2026-01-01")]),
        }), "PA1", 17);

        expect(result).toMatchObject({ data: [{ id: "neuf" }, { id: "vieux" }] });
    });

    it("réunit les paragraphes qui se suivent d'un même orateur", async () => {
        const repo = repository({
            getParagraphes: jest.fn().mockResolvedValue([
                paragraphe("1", "PA1", "un"),
                paragraphe("2", "PA1", "deux"),
                paragraphe("3", "PA2", "réponse"),
                paragraphe("4", "PA1", "trois"),
            ]),
        });

        expect(await getParolesUseCase(repo, 17, "d")).toMatchObject({
            data: [{ id: "1", texte: "un\ndeux" }, { id: "3", texte: "réponse" }, { id: "4", texte: "trois" }],
        });
    });

    it("garde un membre du Gouvernement à droite sur tout le débat", async () => {
        const repo = repository({
            getParagraphes: jest.fn().mockResolvedValue([
                { ...paragraphe("1", "PA9", "un"), qualite: "ministre délégué" },
                paragraphe("2", "PA1", "deux"),
                paragraphe("3", "PA9", "trois"),
            ]),
        });

        expect(await getParolesUseCase(repo, 17, "d")).toMatchObject({
            data: [{ gouvernement: true }, { gouvernement: false }, { gouvernement: true }],
        });
    });

    it("découpe en parties et reporte l'intertitre", async () => {
        const repo = repository({
            getParagraphes: jest.fn().mockResolvedValue([
                { ...paragraphe("1", "PA1", "un"), rubrique: "A" },
                paragraphe("2", "PA1", "deux"),
                { ...paragraphe("3", "PA1", "trois"), rubrique: "B" },
            ]),
        });

        expect(await getParolesUseCase(repo, 17, "d")).toMatchObject({
            data: [{ rubrique: "A", texte: "un\ndeux" }, { rubrique: "B", texte: "trois" }],
        });
    });

    it("garde le nom quand le compte rendu passe à « M. le ministre »", async () => {
        const repo = repository({
            getParagraphes: jest.fn().mockResolvedValue([
                { ...paragraphe("1", "PA1", "un"), orateurs_libelle: "M. Jean Dupont, ministre" },
                { ...paragraphe("2", "PA1", "deux"), orateurs_libelle: "M. le ministre" },
            ]),
        });

        expect(await getParolesUseCase(repo, 17, "d")).toMatchObject({
            data: [{ orateur: "M. Jean Dupont, ministre", texte: "un\ndeux" }],
        });
    });

    it("réunit un même orateur dont le nom imprimé change", async () => {
        const repo = repository({
            getParagraphes: jest.fn().mockResolvedValue([
                { ...paragraphe("1", "PA1", "un"), orateurs_libelle: "M. Jean Dupont (SOC)" },
                { ...paragraphe("2", "PA1", "deux"), orateurs_libelle: "M. Jean Dupont, rapporteur" },
            ]),
        });

        expect(await getParolesUseCase(repo, 17, "d")).toMatchObject({ data: [{ texte: "un\ndeux" }] });
    });

    it("débat inconnu : NOT_FOUND", async () => {
        expect(await getParolesUseCase(repository(), 17, "x")).toMatchObject({ error: "NOT_FOUND" });
    });
});
