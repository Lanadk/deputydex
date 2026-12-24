import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import DebatsVueClient from "@/app/(ui)/(views)/(db)/debats/debats-page-client";
import DebatsPage from "@/app/(ui)/(views)/(db)/debats/page";
import DebatsVuePage, { generateMetadata } from "@/app/(ui)/(views)/(db)/debats/[vue]/page";
import { debatsGateway } from "@/app/(ui)/gateways/debats/debats.gateway";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { questionsGateway } from "@/app/(ui)/gateways/questions/questions.gateway";

let mockLegislature = { id: "17", number: 17, startDate: "2026-10-01", endDate: "2026-12-31" };

jest.mock("@/app/(ui)/providers/legislature-provider", () => ({ useLegislature: () => ({ legislature: mockLegislature }) }));
jest.mock("@/app/(ui)/gateways/debats/debats.gateway", () => ({ debatsGateway: { getDebats: jest.fn() } }));
jest.mock("@/app/(ui)/gateways/deputes/deputes.gateway", () => ({ deputesGateway: { getDeputesList: jest.fn() } }));
jest.mock("@/app/(ui)/gateways/questions/questions.gateway", () => ({
    questionsGateway: { getQuestionsListe: jest.fn(), getThemesQuestions: jest.fn() },
}));
jest.mock("next/navigation", () => {
    const { useEffect, useState } = jest.requireActual<typeof import("react")>("react");
    return {
        notFound: () => { throw new Error("NOT_FOUND"); },
        useSearchParams: () => {
            const [, rendre] = useState(0);
            useEffect(() => {
                const suivre = () => rendre((n) => n + 1);
                window.addEventListener("adresse", suivre);
                return () => window.removeEventListener("adresse", suivre);
            }, []);
            return new URLSearchParams(window.location.search);
        },
    };
});

const getDebats = debatsGateway.getDebats as jest.Mock;
const getQuestionsListe = questionsGateway.getQuestionsListe as jest.Mock;
const getThemes = questionsGateway.getThemesQuestions as jest.Mock;
const page = <T,>(items: T[], pageCount = 1) => ({ items, total: items.length, page: 1, pageSize: 20, pageCount });
const debat = (id: string, jour: string) => ({
    id, jour, titre: `Débat ${id}`, paragraphes: 1, orateurs: 1, principauxOrateurs: [],
});
const choisir = (libelle: string, valeur: string) => {
    const liste = screen.getByText(libelle, { selector: "label" }).parentElement!.querySelector("select")!;
    fireEvent.change(liste, { target: { value: valeur } });
};
const adresse = () => new URLSearchParams(window.location.search);

beforeAll(() => {
    window.matchMedia ??= (query: string) => ({
        matches: true, media: query, addEventListener: () => {}, removeEventListener: () => {},
    }) as unknown as MediaQueryList;
});
beforeEach(() => {
    mockLegislature = { id: "17", number: 17, startDate: "2026-10-01", endDate: "2026-12-31" };
    const remplacer = window.History.prototype.replaceState;
    jest.spyOn(window.history, "replaceState").mockImplementation((...args) => {
        remplacer.apply(window.history, args);
        act(() => { window.dispatchEvent(new Event("adresse")); });
    });
    (deputesGateway.getDeputesList as jest.Mock).mockResolvedValue([{ uid: "PA1", nom: "Aubry", prenom: "A", groupeCode: "SOC" }]);
    getDebats.mockResolvedValue(page([debat("a", "2026-12-02"), debat("b", "2026-12-01")], 2));
    getQuestionsListe.mockResolvedValue(page([]));
    getThemes.mockResolvedValue([{ theme: "logement", questions: 2 }, { theme: "santé", questions: 1 }]);
});
afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
    window.history.replaceState(null, "", "/");
});

describe("liste des débats", () => {
    it("réunit les débats par jour et garde les filtres dans l'adresse", async () => {
        render(<DebatsVueClient slug="seances" theme={null} />);
        expect(await screen.findByText("Débat a")).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Mercredi 2 décembre 2026" })).toBeInTheDocument();
        await screen.findByRole("option", { name: "Aubry A" });

        choisir("Mois", "2026-11");
        choisir("Député", "PA1");
        choisir("Groupe", "SOC");
        choisir("Afficher", "textes");

        expect(adresse().toString()).toBe("mois=2026-11&depute=PA1&groupe=SOC&genre=textes");
        await waitFor(() => expect(getDebats).toHaveBeenLastCalledWith(17, {
            q: "", genre: "textes", mois: "2026-11", groupe: "SOC", depute: "PA1", page: 1,
        }));

        fireEvent.click(screen.getByRole("button", { name: "Réinitialiser" }));
        expect(adresse().toString()).toBe("");
    });

    it("cherche après une pause dans la frappe et change de page", async () => {
        render(<DebatsVueClient slug="seances" theme={null} />);
        await screen.findByText("Débat a");

        fireEvent.change(screen.getByPlaceholderText("budget, logement, santé…"), { target: { value: "budget" } });
        await waitFor(() => expect(adresse().get("q")).toBe("budget"));

        fireEvent.click(await screen.findByRole("button", { name: "Suivant" }));
        expect(adresse().get("page")).toBe("2");
    });

    it("retire les filtres d'une législature quand on en change", async () => {
        window.history.replaceState(null, "", "/?mois=2026-11&page=2&q=budget");
        const { rerender } = render(<DebatsVueClient slug="seances" theme={null} />);
        await screen.findByText("Débat a");

        mockLegislature = { id: "16", number: 16, startDate: "2022-06-28", endDate: "2024-06-09" };
        rerender(<DebatsVueClient slug="seances" theme={null} />);

        expect(adresse().toString()).toBe("q=budget");
    });

    it("propose de réessayer en cas d'échec", async () => {
        getDebats.mockRejectedValue(new Error("panne"));
        render(<DebatsVueClient slug="seances" theme={null} />);

        expect(await screen.findByRole("button", { name: "Réessayer" })).toBeInTheDocument();
    });
});

describe("questions", () => {
    it("fait choisir un thème", async () => {
        render(<DebatsVueClient slug="questions-ecrites" theme={null} />);
        expect(await screen.findByText("Logement")).toBeInTheDocument();

        fireEvent.change(screen.getByPlaceholderText("Santé, logement, agriculture…"), { target: { value: "zzz" } });

        expect(screen.getByText("Aucun thème ne correspond.")).toBeInTheDocument();
    });

    it("montre les premiers thèmes puis tous", async () => {
        getThemes.mockResolvedValue(Array.from({ length: 30 }, (_, i) => ({ theme: `theme ${i}`, questions: 1 })));
        render(<DebatsVueClient slug="questions-ecrites" theme={null} />);

        fireEvent.click(await screen.findByRole("button", { name: "Voir les 30 thèmes" }));

        expect(screen.getByText("Theme 29")).toBeInTheDocument();
    });

    it("filtre les questions d'un thème", async () => {
        render(<DebatsVueClient slug="questions-ecrites" theme="logement" />);
        expect(await screen.findByText("0 question")).toBeInTheDocument();
        await screen.findByRole("option", { name: /Socialistes/ });

        choisir("Groupe du député", "SOC");
        choisir("Réponse", "sans");

        await waitFor(() => expect(getQuestionsListe).toHaveBeenLastCalledWith(17, {
            q: "", type: "QE", theme: "logement", groupe: "SOC", reponse: "sans", page: 1,
        }));
        fireEvent.click(screen.getByRole("button", { name: "Réinitialiser" }));
        expect(adresse().toString()).toBe("");
    });
});

describe("pages de la rubrique", () => {
    it("propose les quatre rubriques", () => {
        render(<DebatsPage />);

        expect(screen.getByRole("link", { name: /Questions écrites/ })).toHaveAttribute("href", "/debats/questions-ecrites");
    });

    it("ne rend rien pour une rubrique inconnue", () => {
        const { container } = render(<DebatsVueClient slug="inconnue" theme={null} />);

        expect(container).toBeEmptyDOMElement();
    });

    it("404 sur une rubrique inconnue, sinon passe le thème à l'écran", async () => {
        const searchParams = Promise.resolve({ theme: "logement" });

        await expect(DebatsVuePage({ params: Promise.resolve({ vue: "x" }), searchParams })).rejects.toThrow("NOT_FOUND");
        const element = await DebatsVuePage({ params: Promise.resolve({ vue: "seances" }), searchParams });
        expect(element.props).toEqual({ slug: "seances", theme: "logement" });
        expect(await generateMetadata({ params: Promise.resolve({ vue: "seances" }) })).toHaveProperty("title");
        expect(await generateMetadata({ params: Promise.resolve({ vue: "x" }) })).toEqual({});
    });
});
