import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { AnswerCards } from "@/app/(ui)/components/assistant/answer-cards";
import { AnswerFigures } from "@/app/(ui)/components/assistant/answer-figures";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";

jest.mock("@/app/(ui)/gateways/deputes/deputes.gateway", () => ({ deputesGateway: { getDeputeLegislatures: jest.fn(), getDeputeIdentity: jest.fn() } }));

it("affiche un chiffre clé avec son unité, aux couleurs du groupe nommé", () => {
    render(<AnswerFigures figures={[{ label: "Rassemblement National", value: 58.5, unit: "%", period: "17e législature", title: "Présence", url: "/statistics" }]} />);

    expect(screen.getByText("58,5 %")).toBeInTheDocument();
    expect(screen.getByText("Rassemblement National · Présence · 17e législature")).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveStyle({ "--assistant-figure-color": "#003189" });
});

it("affiche les voix et le résultat d'un scrutin", () => {
    render(<AnswerCards cards={[{ kind: "scrutins", id: "V1", title: "Le budget", url: "/scrutins/V1", date: "5 juin 2023", outcome: "rejeté", votes: { for: 74, against: 78, abstentions: 0 } }]} />);

    expect(screen.getByRole("link")).toHaveAttribute("href", "/scrutins/V1");
    for (const text of ["rejeté", "74 pour", "78 contre", "0 abstention"]) expect(screen.getByText(text)).toBeInTheDocument();
});

it("garde la carte d'un député dont la photo ne se charge pas", async () => {
    jest.mocked(deputesGateway.getDeputeLegislatures).mockRejectedValue(new Error("down"));
    render(<AnswerCards cards={[{ kind: "deputes", id: "PA1", title: "Ada Martin", url: "/deputes/PA1", groupCode: "SOC" }]} />);

    expect(await screen.findByText("Ada Martin")).toBeInTheDocument();
    expect(screen.getByText("SOC")).toBeInTheDocument();
});
