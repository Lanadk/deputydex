import React from "react";
import { act, render, screen } from "@testing-library/react";
import { parserPoids, ScoreBaremeProvider, useScoreBaremeChoisi } from "@/app/(ui)/providers/score-bareme-provider";

describe("parserPoids", () => {
    it("lit un objet de nombres", () => {
        expect(parserPoids('{"a":60,"b":40}')).toEqual({ a: 60, b: 40 });
    });

    it.each([null, "", "pas du json", "[1,2]", "{}", '{"a":"60"}', "null"])("refuse %p", (brut) => {
        expect(parserPoids(brut)).toBeNull();
    });
});

function Sonde() {
    const { poidsChoisis, choisir } = useScoreBaremeChoisi();
    return (
        <>
            <p>{poidsChoisis === null ? "défaut" : JSON.stringify(poidsChoisis)}</p>
            <button onClick={() => choisir({ a: 100 })}>choisir</button>
            <button onClick={() => choisir(null)}>revenir</button>
        </>
    );
}

describe("ScoreBaremeProvider", () => {
    beforeEach(() => window.localStorage.clear());

    it("enregistre le barème choisi dans le navigateur et revient au défaut", () => {
        render(<ScoreBaremeProvider><Sonde /></ScoreBaremeProvider>);
        expect(screen.getByText("défaut")).toBeInTheDocument();

        act(() => screen.getByRole("button", { name: "choisir" }).click());
        expect(screen.getByText('{"a":100}')).toBeInTheDocument();
        expect(window.localStorage.getItem("deputydex:bareme-score")).toBe('{"a":100}');

        act(() => screen.getByRole("button", { name: "revenir" }).click());
        expect(window.localStorage.getItem("deputydex:bareme-score")).toBeNull();
        expect(screen.getByText("défaut")).toBeInTheDocument();
    });
});
