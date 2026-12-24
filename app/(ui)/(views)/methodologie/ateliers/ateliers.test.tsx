import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { JourneePresence } from "@/app/(ui)/(views)/methodologie/ateliers/journee-presence";
import { ScoreSurCent } from "@/app/(ui)/(views)/methodologie/ateliers/score-sur-cent";
import { SeuilRetenue } from "@/app/(ui)/(views)/methodologie/ateliers/seuil-retenue";
import { CopierBouton } from "@/app/(ui)/(views)/methodologie/copier-bouton";

describe("ateliers de la méthodologie", () => {
    it("change le verdict de la journée selon ce que fait le député", () => {
        render(<JourneePresence />);
        expect(screen.getByRole("status")).toHaveTextContent("Compté absent");

        fireEvent.click(screen.getByRole("checkbox", { name: "Il vote en personne" }));

        expect(screen.getByRole("status")).toHaveTextContent("Compté présent");
    });

    it("interdit de voter un jour sans vote public", () => {
        render(<JourneePresence />);
        fireEvent.click(screen.getByRole("checkbox", { name: "Il y a une séance avec un vote public" }));

        expect(screen.getByRole("checkbox", { name: "Il vote en personne" })).toBeDisabled();
        expect(screen.getByRole("status")).toHaveTextContent("Jour non compté");
    });

    it("traduit le score en députés devancés", () => {
        render(<ScoreSurCent />);
        fireEvent.change(screen.getByRole("slider"), { target: { value: "30" } });
        expect(screen.getByRole("status")).toHaveTextContent("en devance environ 30");
    });

    it("donne le palier de retenue et borne les participations au nombre de votes", () => {
        render(<SeuilRetenue />);
        expect(screen.getByRole("status")).toHaveTextContent("1/3 de l'indemnité");

        const [votes, participations] = screen.getAllByRole("slider");
        fireEvent.change(participations!, { target: { value: "8" } });
        expect(screen.getByRole("status")).toHaveTextContent("Aucune");

        fireEvent.change(votes!, { target: { value: "4" } });
        expect(screen.getByRole("status")).toHaveTextContent("4 votes sur 4");
    });

    it("copie la phrase dans le presse-papiers", async () => {
        const writeText = jest.fn().mockResolvedValue(undefined);
        Object.assign(navigator, { clipboard: { writeText } });
        render(<CopierBouton texte="Phrase juste." />);

        fireEvent.click(screen.getByRole("button", { name: /Copier/ }));

        expect(await screen.findByRole("button", { name: /Copié/ })).toBeInTheDocument();
        expect(writeText).toHaveBeenCalledWith("Phrase juste.");
    });
});
