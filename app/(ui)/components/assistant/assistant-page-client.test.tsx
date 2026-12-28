import { act, fireEvent, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import AssistantPageClient from "@/app/(ui)/components/assistant/assistant-page-client";
import { assistantGateway } from "@/app/(ui)/gateways/assistant/assistant.gateway";

jest.mock("@/app/(ui)/gateways/assistant/assistant.gateway", () => ({ assistantGateway: { ask: jest.fn() } }));
const ask = jest.mocked(assistantGateway.ask);

const answer = {
    status: "answered" as const,
    text: "Le texte est **adopté** [1].\n\n- 135 pour\n- 64 contre",
    memory: "Le texte est **adopté** [V1].",
    sources: [{ ref: 1, origin: "Scrutin", title: "Le budget", detail: "05/06/2023 · adopté", excerpt: null as string | null, url: "/scrutins/V1" }],
    figures: [],
    cards: [],
    mentions: { names: [], groupPages: {} },
    unverifiedNumbers: [] as string[],
    usage: { inputTokens: 1, outputTokens: 1, searches: 1, documents: 1, costEuros: 0.002 },
};

async function send(question: string) {
    fireEvent.change(screen.getByRole("textbox", { name: "Votre question" }), { target: { value: question } });
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Envoyer la question" })));
}

beforeEach(() => ask.mockReset().mockResolvedValue(answer));

it("affiche la réponse mise en forme et ses sources", async () => {
    render(<AssistantPageClient />);

    await send("Le budget ?");

    const log = within(screen.getByRole("log"));
    expect(log.getByText("Le budget ?")).toBeInTheDocument();
    expect(log.getByText("adopté").closest("strong")).toBeInTheDocument();
    expect(log.getByText("135 pour").closest("li")).toHaveTextContent(/^135 pour$/);
    expect(log.getByRole("link", { name: "Source 1 : Scrutin, Le budget" })).toHaveAttribute("href", "/scrutins/V1");
    expect(log.getByText("Scrutin (1)")).toBeInTheDocument();
    expect(log.getByRole("link", { name: "Le budget" }).closest("li")).toHaveTextContent("Scrutin Le budget · 05/06/2023 · adopté");
});

it("affiche un tableau, avec ses voix et ses sources", async () => {
    ask.mockResolvedValue({ ...answer, text: "| Groupe | Vote clé |\n|---|---|\n| {{groupe RN}} | 86 pour, 0 contre [1] |" });
    render(<AssistantPageClient />);

    await send("Les positions ?");

    const cells = within(screen.getByRole("table")).getAllByRole("cell");
    expect(screen.getByRole("columnheader", { name: "Vote clé" })).toBeInTheDocument();
    expect(cells[0]).toHaveTextContent("RN");
    expect(cells[1]).toHaveTextContent("86 pour, 0 contre");
    expect(within(cells[1]!).getByRole("link")).toHaveAttribute("href", "/scrutins/V1");
});

it("montre l'extrait d'une source et les nombres à vérifier", async () => {
    ask.mockResolvedValue({ ...answer, sources: answer.sources.map((source) => ({ ...source, excerpt: "Le passage lu" })), unverifiedNumbers: ["312", "61,4"] });
    render(<AssistantPageClient />);

    await send("Le budget ?");

    expect(screen.getByText("Le passage lu")).toBeInTheDocument();
    expect(screen.getByText("À vérifier : 312 ; 61,4.")).toBeInTheDocument();
});

it("envoie les échanges précédents avec la question suivante", async () => {
    render(<AssistantPageClient />);
    fireEvent.click(screen.getByRole("tab", { name: "Conversation" }));
    await send("Le budget ?");

    await send("Et qui a voté contre ?");

    expect(ask).toHaveBeenLastCalledWith("Et qui a voté contre ?", [{ question: "Le budget ?", answer: answer.memory, unverified: [] }]);
});

it("s'ouvre en question seule : n'envoie rien des questions précédentes et remplace la réponse", async () => {
    render(<AssistantPageClient />);
    await send("Le budget ?");

    await send("Le nucléaire ?");

    expect(ask).toHaveBeenLastCalledWith("Le nucléaire ?", []);
    expect(screen.queryByText("Le budget ?")).not.toBeInTheDocument();
});

it("garde la conversation quand on change de mode", async () => {
    render(<AssistantPageClient />);
    fireEvent.click(screen.getByRole("tab", { name: "Conversation" }));
    await send("Le budget ?");

    fireEvent.click(screen.getByRole("tab", { name: "Question seule" }));
    expect(screen.queryByText("Le budget ?")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Conversation" }));
    expect(screen.getByText("Le budget ?")).toBeInTheDocument();
});

it("propose de réessayer après un échec, sans doubler la question", async () => {
    ask.mockRejectedValueOnce(new Error("down"));
    render(<AssistantPageClient />);
    await send("Le budget ?");

    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Réessayer" })));

    expect(screen.getAllByText("Le budget ?")).toHaveLength(1);
    expect(screen.getByText("adopté")).toBeInTheDocument();
});

it("oublie tout avec « Nouvelle conversation », même une réponse en route", async () => {
    let finish: (value: typeof answer) => void = () => undefined;
    ask.mockReturnValueOnce(new Promise((resolve) => { finish = resolve; }));
    render(<AssistantPageClient />);
    fireEvent.click(screen.getByRole("tab", { name: "Conversation" }));
    await send("Le budget ?");

    fireEvent.click(screen.getByRole("button", { name: "Nouvelle conversation" }));
    await act(async () => finish(answer));

    expect(screen.queryByText("adopté")).not.toBeInTheDocument();
});

it("pose une seule fois la question venue de la recherche", async () => {
    window.history.replaceState(null, "", "/assistant?q=Budget");
    const { rerender } = render(<AssistantPageClient initialQuestion="Budget" />);
    await act(async () => rerender(<AssistantPageClient initialQuestion="Budget" />));

    expect(ask).toHaveBeenCalledTimes(1);
    expect(window.location.search).toBe("");
});
