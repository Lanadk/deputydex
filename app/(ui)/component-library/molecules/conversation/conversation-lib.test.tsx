import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { ConversationLib } from "@/app/(ui)/component-library/molecules/conversation/conversation-lib";
import { mockTextHeight } from "@/app/(ui)/component-library/_core/hooks/text-height.mock";

const message = (id: string, author: string, text = id) => ({ id, author, text });

describe("ConversationLib", () => {
    beforeEach(() => mockTextHeight(400));

    it("n'a pas de bouton quand le message tient en entier", () => {
        mockTextHeight(60);
        render(<ConversationLib messages={[message("1", "Alice", "a".repeat(500))]} />);

        expect(screen.queryByRole("button", { name: "Lire la suite" })).not.toBeInTheDocument();
    });

    it("nomme l'auteur une fois par suite de messages et compte les personnes", () => {
        render(<ConversationLib messages={[message("1", "Alice"), message("2", "Alice"), message("3", "Bruno")]} />);

        expect(screen.getAllByText("Alice")).toHaveLength(1);
        expect(screen.getByText("2 participants")).toBeInTheDocument();
    });

    it("affiche la suite par paquets", () => {
        render(<ConversationLib pageSize={1} messages={[message("un", "Alice"), message("deux", "Bruno")]} />);
        expect(screen.queryByText("deux")).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Afficher la suite (1)" }));

        expect(screen.getByText("deux")).toBeInTheDocument();
    });

    it("surligne le mot cherché en gardant tout le fil, déplié", () => {
        render(<ConversationLib pageSize={1} highlight="santé" messages={[message("1", "Alice", "a".repeat(500) + " la sante"), message("deux", "Bruno")]} />);

        expect(screen.getByText("deux")).toBeInTheDocument();

        expect(screen.getByText("sante").tagName).toBe("MARK");
        expect(screen.getAllByRole("button", { name: "Réduire" })).toHaveLength(2);
    });

    it("replie un long message", () => {
        render(<ConversationLib messages={[message("1", "Alice", "a".repeat(500))]} />);

        fireEvent.click(screen.getByRole("button", { name: "Lire la suite" }));

        expect(screen.getByRole("button", { name: "Réduire" })).toHaveAttribute("aria-expanded", "true");
    });
});
