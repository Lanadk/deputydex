import { fireEvent, render, screen } from "@testing-library/react";
import { DebatCard } from "@/app/(ui)/components/debats/debat-card";
import { DebatConversation } from "@/app/(ui)/components/debats/debat-conversation";
import { deputeOptions, groupeOptions, moisDe, TOUS } from "@/app/(ui)/components/debats/filtres-options";
import { personneProps } from "@/app/(ui)/components/debats/orateur";
import { QuestionCard } from "@/app/(ui)/components/debats/question-card";
import type { DebatDTO, ParoleDTO } from "@/app/domains/debats/dto/debats.dto";
import type { DeputeListItemDTO } from "@/app/domains/deputes/dto/depute-list-item.dto";
import type { QuestionItemDTO } from "@/app/domains/questions/dto/questions-liste.dto";

const parole = (id: string, champs: Partial<ParoleDTO>): ParoleDTO => ({
    id, acteurUid: "PA1", orateur: "M. Jean Dupont", photo: null, groupeCode: "SOC", gouvernement: false,
    rubrique: "Logement", texte: "Le logement manque.", ...champs,
});

const orateur = (uid: string) => ({ uid, nom: `Orateur ${uid}`, photo: null, groupeCode: null });

beforeAll(() => {
    window.matchMedia ??= (query: string) => ({
        matches: true, media: query, addEventListener: () => {}, removeEventListener: () => {},
    }) as unknown as MediaQueryList;
});
describe("cartes des débats", () => {
    it("montre trois orateurs et compte les autres", () => {
        const debat: DebatDTO = {
            id: "d1", jour: "2026-12-02", titre: null, paragraphes: 4, orateurs: 5,
            principauxOrateurs: ["1", "2", "3", "4"].map(orateur),
        };
        render(<DebatCard debat={debat} legislature={17} />);

        expect(screen.getByRole("link")).toHaveAttribute("href", "/debats/seance/17/d1");
        expect(screen.getByText("Séance, hors ordre du jour")).toBeInTheDocument();
        expect(screen.getByText("+2")).toBeInTheDocument();
        expect(screen.queryByText("Orateur 4")).not.toBeInTheDocument();
    });

    it("dit si la question a reçu une réponse", () => {
        const question: QuestionItemDTO = {
            uid: "Q1", type: "QE", numero: 1, date: "2026-10-01", rubrique: "logement", sujet: "Loyers",
            ministere: "Logement", auteurUid: "PA1", auteur: "Jean Dupont", auteurPhoto: null, groupeCode: "SOC",
            dateReponse: null, repondue: false,
        };
        const { rerender } = render(<QuestionCard question={question} />);
        expect(screen.getByText("En attente de réponse")).toBeInTheDocument();

        rerender(<QuestionCard question={{ ...question, repondue: true }} />);
        expect(screen.getByText("✓ Répondue")).toBeInTheDocument();
    });

    it("tire les initiales du nom sans civilité ni fonction", () => {
        expect(personneProps({ nom: "Mme Anne Martin, ministre", photo: null })).toMatchObject({ avatarName: "Anne Martin", tag: null });
    });
});

describe("DebatConversation", () => {
    const valeurTous = TOUS;
    const PAROLES = [
        parole("1", {}),
        parole("2", { acteurUid: "PA2", orateur: "Mme Anne Martin", gouvernement: true, groupeCode: null, rubrique: "Santé", texte: "La santé avance. (Applaudissements.)" }),
    ];
    const choisir = (libelle: string, valeur: string) => {
        const liste = screen.getByText(libelle, { selector: "label" }).parentElement!.querySelector("select")!;
        fireEvent.change(liste, { target: { value: valeur } });
    };

    it("recalcule les chiffres sur le chapitre choisi", () => {
        const stats = {
            camps: [{ camp: "SOC", orateurs: 1, prisesDeParole: 40, mots: 400 }],
            orateurs: [{ key: "PA1", acteurUid: "PA1", nom: "Jean Dupont", camp: "SOC", prisesDeParole: 40, mots: 400 }],
        };
        render(<DebatConversation titre="Budget" seance="Séance" paroles={PAROLES} perimetres={[{ id: "debat", label: "Ce débat", stats }]} />);
        expect(screen.getByRole("figure")).toHaveTextContent("40");

        choisir("Chapitre", "Santé");

        expect(screen.getByRole("figure")).toHaveTextContent("Gouvernement");
        expect(screen.getByRole("figure")).not.toHaveTextContent("40");
    });

    it("accorde le groupe et l'orateur, et ne montre qu'un jeu de chiffres", () => {
        const stats = {
            camps: [{ camp: "SOC", orateurs: 1, prisesDeParole: 1, mots: 1 }],
            orateurs: [{ key: "PA1", acteurUid: "PA1", nom: "Jean Dupont", camp: "SOC", prisesDeParole: 1, mots: 1 }],
        };
        render(<DebatConversation titre="Budget" seance="Séance" paroles={PAROLES} perimetres={[{ id: "debat", label: "Ce débat", stats }]} />);
        const valeur = (libelle: string) => screen.getByText(libelle, { selector: "label" }).parentElement!.querySelector("select")!.value;

        choisir("Orateur", "Jean Dupont");
        expect(valeur("Groupe")).toBe("SOC");
        expect(screen.getAllByText(/^prises de parole/)).toHaveLength(1);

        choisir("Groupe", "gouvernement");
        expect(valeur("Orateur")).toBe(valeurTous);
    });

    it("surligne le mot cherché sans retirer de message", () => {
        render(<DebatConversation titre="Budget" seance="Séance" paroles={PAROLES} />);

        fireEvent.change(screen.getByPlaceholderText("retraites, logement…"), { target: { value: "sante" } });

        expect(screen.getByText("santé").tagName).toBe("MARK");
        expect(screen.getByText("Le logement manque.", { exact: false })).toBeInTheDocument();
        expect(screen.getByText("Mot trouvé dans 1 intervention")).toBeInTheDocument();
    });

    it("filtre par chapitre et par camp, et efface tout", () => {
        render(<DebatConversation titre="Budget" seance="Séance" paroles={PAROLES} />);
        expect(screen.getByRole("link", { name: "Jean Dupont" })).toHaveAttribute("href", "/deputes/PA1");

        choisir("Chapitre", "Santé");
        expect(screen.queryByRole("link", { name: "Jean Dupont" })).not.toBeInTheDocument();

        // Aucun membre de SOC dans ce chapitre : le groupe n'est plus proposé.
        expect(screen.queryByRole("option", { name: /Socialistes/ })).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Tout effacer" }));
        expect(screen.getByRole("link", { name: "Jean Dupont" })).toBeInTheDocument();
    });

    it("réunit les groupes au-delà des premiers", () => {
        const codes = ["SOC", "RN", "DR", "EPR", "DEM", "GDR", "UDR", "LIOT"];
        render(<DebatConversation titre="Budget" seance="Séance" paroles={codes.map((code, i) => parole(String(i), { groupeCode: code, orateur: `M. Nom ${i}`, acteurUid: null }))} />);

        expect(screen.getByText("Autres")).toBeInTheDocument();
    });
});

describe("options des filtres", () => {
    const depute = (uid: string, nom: string, groupeCode: string | null) =>
        ({ uid, nom, prenom: "A", groupeCode }) as DeputeListItemDTO;
    const DEPUTES = [depute("PA2", "Zola", "SOC"), depute("PA1", "Aubry", "SOC"), depute("PA3", "Blum", null)];

    it("classe les députés par nom et ne répète pas les groupes", () => {
        expect(deputeOptions(DEPUTES).map((o) => o.value)).toEqual(["tous", "PA1", "PA3", "PA2"]);
        expect(groupeOptions(DEPUTES).map((o) => o.value)).toEqual(["tous", "SOC"]);
    });

    it("liste les mois de la législature, du plus récent au premier", () => {
        const legislature = { id: 17, number: 17, startDate: "2026-01-15", endDate: "2026-03-02" };

        expect(moisDe(legislature).map((m) => m.value)).toEqual(["2026-03", "2026-02", "2026-01"]);
        expect(moisDe({ ...legislature, startDate: null })).toEqual([]);
    });
});
