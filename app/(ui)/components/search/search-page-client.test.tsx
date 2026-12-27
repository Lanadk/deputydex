import { act, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import SearchPageClient from "@/app/(ui)/components/search/search-page-client";
import { searchGateway } from "@/app/(ui)/gateways/search/search.gateway";

jest.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(window.location.search) }));
jest.mock("@/app/(ui)/gateways/search/search.gateway", () => ({ searchGateway: { search: jest.fn() } }));

const search = jest.mocked(searchGateway.search);

const results = {
    items: [
        {
            id: "Q1",
            type: "question" as const,
            title: [{ text: "Pollution", match: true }],
            excerpt: [],
            category: "QE" as const,
            author: "Ada Martin",
            groupCode: "ABC",
            legislature: 17,
            date: "2024-01-02",
            answered: false,
            url: "/debats/question/Q1",
        },
    ],
    total: 1,
    page: 1,
    pageSize: 10,
    pageCount: 1,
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

    it("searches a suggestion on click", async () => {
        search.mockResolvedValue(results);
        const page = renderPage();

        fireEvent.click(screen.getByRole("button", { name: "Pesticides" }));
        await act(async () => page.rerender());

        expect(search).toHaveBeenCalledWith("Pesticides", 1);
        expect(screen.getByRole("searchbox")).toHaveValue("Pesticides");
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
        expect(search).toHaveBeenCalledWith("pollution", 1);
        expect(screen.getByRole("link", { name: "Pollution" })).toHaveAttribute("href", "/debats/question/Q1");
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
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
