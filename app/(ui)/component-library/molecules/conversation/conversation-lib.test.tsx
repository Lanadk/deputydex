import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { ConversationLib } from "@/app/(ui)/component-library/molecules/conversation/conversation-lib";

const message = (id: string, author: string, text = id) => ({ id, author, text });

describe("ConversationLib", () => {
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
        expect(screen.getByRole("button", { name: "Réduire" })).toBeInTheDocument();
    });

    it("replie un long message", () => {
        render(<ConversationLib messages={[message("1", "Alice", "a".repeat(500))]} />);

        fireEvent.click(screen.getByRole("button", { name: "Lire la suite" }));

        expect(screen.getByRole("button", { name: "Réduire" })).toHaveAttribute("aria-expanded", "true");
    });
});
