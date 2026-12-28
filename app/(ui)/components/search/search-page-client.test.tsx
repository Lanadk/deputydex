import { act, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import SearchPageClient from "@/app/(ui)/components/search/search-page-client";
import { searchGateway } from "@/app/(ui)/gateways/search/search.gateway";

jest.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(window.location.search) }));
jest.mock("@/app/(ui)/components/statistics/entity-resolvers/hook/use-legislatures-list", () => ({
    useLegislaturesList: () => [{ id: 1, number: 17, startDate: null, endDate: null }],
}));
jest.mock("@/app/(ui)/gateways/search/search.gateway", () => ({
    searchGateway: {
        search: jest.fn(),
        getOptions: jest.fn().mockResolvedValue({
            groups: [{ id: "EPR", label: "Ensemble", codes: ["EPR"] }],
            deputies: [{ uid: "PA1", name: "Martin Ada", groupCodes: ["EPR"] }],
        }),
    },
}));

const search = jest.mocked(searchGateway.search);

const results = {
    items: [
        {
            id: "Q1",
            kind: "questions" as const,
            title: [{ text: "Pollution", match: true }],
            excerpt: [],
            badge: "Question écrite",
            author: "Ada Martin",
            groupCode: "ABC",
            legislature: 17,
            date: "2024-01-02",
            details: ["Sans réponse"],
            url: "/debats/question/Q1",
            votes: null,
            positions: [],
            tone: null,
        },
    ],
    total: 1,
    page: 1,
    pageSize: 10,
    pageCount: 1,
    interpretation: null,
    topDeputies: [],
    breakdowns: [],
    ranking: null,
    dossier: null,
    sections: [],
    deputyChoices: null, voters: null,
};

/** La page lit la requête dans l'adresse : on la re-rend comme le ferait Next après `replaceState`. */
function renderPage(url = "/search") {
    window.history.replaceState(null, "", url);
    const view = render(<SearchPageClient />);
    return { rerender: () => view.rerender(<SearchPageClient />) };
}

const type = (text: string) => fireEvent.change(screen.getByRole("searchbox"), { target: { value: text } });

describe("SearchPageClient", () => {
    beforeEach(() => {
        jest.useFakeTimers();
        search.mockReset();
    });
    afterEach(() => jest.useRealTimers());

    it("shows the dossier it is limited to, and lets it go", async () => {
        search.mockResolvedValue({ ...results, dossier: { uid: "DLR5L17N1", title: "Fin de vie" } });
        const page = renderPage("/search?dossier=DLR5L17N1");

        await act(async () => page.rerender());

        expect(search).toHaveBeenCalledWith({ page: "1", dossier: "DLR5L17N1" });
        expect(screen.getByText(/du dossier « Fin de vie »/)).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Retirer" }));
        expect(window.location.search).toBe("");
    });

    it("searches a suggestion on click", async () => {
        search.mockResolvedValue(results);
        const page = renderPage();

        fireEvent.click(screen.getByRole("button", { name: "Hôpitaux ruraux" }));
        await act(async () => page.rerender());

        expect(search).toHaveBeenCalledWith({ q: "Hôpitaux ruraux", page: "1" });
        expect(screen.getByRole("searchbox")).toHaveValue("Hôpitaux ruraux");
    });

    it("hands the typed question to the assistant, only where it is enabled", () => {
        window.history.replaceState(null, "", "/search");
        const { rerender } = render(<SearchPageClient assistant />);
        const link = () => screen.queryByRole("link", { name: "Demander à Lana, l'assistante IA" });
        expect(link()).toHaveAttribute("href", "/assistant");

        type("Qui préside ?");
        expect(link()).toHaveAttribute("href", "/assistant?q=Qui+pr%C3%A9side+%3F");

        rerender(<SearchPageClient />);
        expect(link()).not.toBeInTheDocument();
    });

    it("empties the input when the menu brings back the empty page", async () => {
        search.mockResolvedValue(results);
        const page = renderPage("/search?q=eau");

        window.history.replaceState(null, "", "/search");
        await act(async () => page.rerender());

        expect(screen.getByRole("searchbox")).toHaveValue("");
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    it("shows the title, the input and suggestions until something is typed", () => {
        renderPage();

        expect(screen.getByRole("heading", { name: "Députédex" })).toBeInTheDocument();

        expect(screen.getByRole("searchbox")).toHaveValue("");
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
        expect(search).not.toHaveBeenCalled();
    });

    it("shows the spinner while typing, then the results", async () => {
        search.mockResolvedValue(results);
        const page = renderPage();

        type("pollution");
        expect(screen.getByRole("status")).toBeInTheDocument();
        expect(search).not.toHaveBeenCalled();

        await act(async () => jest.advanceTimersByTime(400));
        await act(async () => page.rerender());

        expect(search).toHaveBeenCalledTimes(1);
        expect(search).toHaveBeenCalledWith({ q: "pollution", page: "1" });
        expect(screen.getByRole("link", { name: "Pollution" })).toHaveAttribute("href", "/debats/question/Q1");
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    it("searches again with the chosen filters, then resets them", async () => {
        search.mockResolvedValue(results);
        let page!: ReturnType<typeof renderPage>;
        await act(async () => {
            page = renderPage("/search?q=eau&page=3");
        });
        const choose = async (name: string, value: string) => {
            fireEvent.change(screen.getByRole("combobox", { name }), { target: { value } });
            await act(async () => page.rerender());
        };

        await act(async () => {});
        await choose("Trier", "recent");
        await choose("Législature", "17");

        // Changer un filtre ramène à la première page.
        expect(search).toHaveBeenLastCalledWith({ q: "eau", page: "1", sort: "recent", legislature: "17" });

        fireEvent.click(screen.getByRole("button", { name: "Effacer" }));
        await act(async () => page.rerender());

        expect(search).toHaveBeenLastCalledWith({ q: "eau", page: "1" });
    });

    it("offers the filters of the tab, and drops those the next tab cannot use", async () => {
        search.mockResolvedValue(results);
        let page!: ReturnType<typeof renderPage>;
        await act(async () => {
            page = renderPage("/search?q=eau&kind=questions&answered=yes&legislature=17");
        });

        expect(screen.getByRole("combobox", { name: "Réponse" })).toHaveValue("yes");
        expect(screen.getByRole("combobox", { name: "Type de question" })).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: /Scrutins/ }));
        await act(async () => page.rerender());

        expect(search).toHaveBeenLastCalledWith({ q: "eau", page: "1", kind: "ballots", legislature: "17" });
        expect(screen.queryByRole("combobox", { name: "Réponse" })).not.toBeInTheDocument();
        expect(screen.queryByRole("combobox", { name: "Type de question" })).not.toBeInTheDocument();
        expect(screen.getByRole("combobox", { name: "Résultat" })).toBeInTheDocument();
    });

    it("offers to compare, not to replace, the deputy named in the sentence", async () => {
        search.mockResolvedValue({
            ...results,
            interpretation: {
                groups: [],
                deputy: { uid: "PA1", name: "Ada Martin" },
                labels: [],
                text: "",
                notices: [],
                destinations: [],
                charts: [],
                answer: null,
                people: [],
                legislature: null,
            },
            deputyChoices: [{ uid: "PA2", name: "Durand Marc", count: 12 }],
        });
        let page!: ReturnType<typeof renderPage>;
        await act(async () => {
            page = renderPage("/search?q=Ada+Martin&kind=ballots");
        });
        await act(async () => page.rerender());

        expect(screen.queryByRole("combobox", { name: "Député" })).not.toBeInTheDocument();
        expect(screen.queryByRole("combobox", { name: "Groupe politique" })).not.toBeInTheDocument();
        expect(screen.getByRole("option", { name: "Durand Marc (12)" })).toBeInTheDocument();
        expect(screen.queryByRole("combobox", { name: "Votes comparés" })).not.toBeInTheDocument();

        fireEvent.change(screen.getByRole("combobox", { name: "Avec un autre député" }), { target: { value: "PA2" } });
        await act(async () => page.rerender());

        expect(search).toHaveBeenLastCalledWith({ q: "Ada Martin", page: "1", kind: "ballots", with: "PA2" });
    });

    it("says what was understood, ranks the deputies and can search the words as typed", async () => {
        search.mockResolvedValue({
            ...results,
            interpretation: {
                groups: [{ id: "EPR", label: "Ensemble" }],
                deputy: null,
                labels: [],
                text: "eau",
                notices: ["les votes"],
                destinations: [{ label: "Les scrutins", href: "/scrutins" }],
                charts: [],
                answer: null,
                people: [],
                legislature: null,
            },
            topDeputies: [{ uid: "PA1", name: "Ada Martin", group: "EPR", count: 3 }],
        });
        let page!: ReturnType<typeof renderPage>;
        await act(async () => {
            page = renderPage("/search?q=eau");
        });

        expect(screen.getByText("groupe Ensemble")).toBeInTheDocument();
        expect(screen.getByText(/ne couvre pas encore les votes/)).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Les scrutins" })).toHaveAttribute("href", "/scrutins");

        fireEvent.click(screen.getByRole("button", { name: /Ada Martin/ }));
        await act(async () => page.rerender());
        expect(search).toHaveBeenLastCalledWith({ q: "eau", page: "1", deputy: "PA1" });

        fireEvent.click(screen.getByRole("button", { name: "Chercher la phrase telle quelle" }));
        await act(async () => page.rerender());
        expect(search).toHaveBeenLastCalledWith({ q: "eau", page: "1", deputy: "PA1", literal: "yes" });
    });

    it("says when the search is unavailable", async () => {
        search.mockRejectedValue(new Error("down"));

        await act(async () => {
            renderPage("/search?q=eau");
        });

        expect(screen.getByRole("alert")).toHaveTextContent("La recherche est indisponible");
    });

    it("says when nothing is found", async () => {
        search.mockResolvedValue({ ...results, items: [], total: 0 });

        await act(async () => {
            renderPage("/search?q=xyz");
        });

        expect(screen.getByText("Aucun résultat pour « xyz ».")).toBeInTheDocument();
    });
});
