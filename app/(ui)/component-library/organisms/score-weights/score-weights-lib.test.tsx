import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import {
    memesParts, memesPoids, partsPoids, PoidsScore, scenarioActif, ScenarioScore, ScoreWeightsLib, ThemeScore, totalPoids,
} from "@/app/(ui)/component-library/organisms/score-weights/score-weights-lib";

const IDS = ["a", "b", "c"];
const INFO = "Imposer un barème figé serait un choix politique.";
const THEMES: ThemeScore[] = [
    { id: "a", label: "Thème A", description: "Ce que mesure A." },
    { id: "b", label: "Thème B" },
    { id: "c", label: "Thème C" },
];
const SCENARIOS: ScenarioScore[] = [
    { id: "defaut", label: "Équilibré", description: "Un peu de tout.", poids: { a: 20, b: 10, c: 10 } },
    { id: "a-seul", label: "Tout sur A", description: "Seul A compte.", poids: { a: 10, b: 0, c: 0 } },
];

describe("partsPoids", () => {
    it("ramène les poids à des parts en % (un chiffre après la virgule)", () => {
        expect(partsPoids({ a: 1, b: 1, c: 1 }, IDS)).toEqual({ a: 33.3, b: 33.3, c: 33.3 });
        expect(partsPoids({ a: 20, b: 10, c: 10 }, IDS)).toEqual({ a: 50, b: 25, c: 25 });
    });

    it("thème absent ou négatif : 0 ; rien ne compte : 0 partout", () => {
        expect(partsPoids({ a: 10, b: -5 }, IDS)).toEqual({ a: 100, b: 0, c: 0 });
        expect(partsPoids({}, IDS)).toEqual({ a: 0, b: 0, c: 0 });
    });
});

describe("totalPoids / memesPoids", () => {
    it("somme les poids (négatif ou absent : 0)", () => {
        expect(totalPoids({ a: 40, b: 35, c: -5 }, IDS)).toBe(75);
        expect(totalPoids({ a: 12.5, b: 12.5 }, IDS)).toBe(25);
    });

    it("compare les poids thème par thème", () => {
        expect(memesPoids({ a: 50, b: 50 }, { a: 50, b: 50, c: 0 }, IDS)).toBe(true);
        expect(memesPoids({ a: 2, b: 1, c: 1 }, { a: 20, b: 10, c: 10 }, IDS)).toBe(false);
    });
});
describe("memesParts / scenarioActif", () => {
    it("des poids proportionnels sont le même barème", () => {
        expect(memesParts({ a: 2, b: 1, c: 1 }, { a: 20, b: 10, c: 10 }, IDS)).toBe(true);
        expect(memesParts({ a: 2, b: 1, c: 1 }, { a: 20, b: 15, c: 10 }, IDS)).toBe(false);
    });

    it("retrouve le scénario des poids, null pour un barème réglé à la main", () => {
        expect(scenarioActif({ a: 40, b: 20, c: 20 }, SCENARIOS, IDS)?.id).toBe("defaut");
        expect(scenarioActif({ a: 5 }, SCENARIOS, IDS)?.id).toBe("a-seul");
        expect(scenarioActif({ a: 5, b: 5, c: 0 }, SCENARIOS, IDS)).toBeNull();
    });
});

function renderLib(poids: PoidsScore, onChange = jest.fn()) {
    render(<ScoreWeightsLib themes={THEMES} scenarios={SCENARIOS} defaultScenarioId="defaut" poids={poids} onChange={onChange} reglagesOuverts info={INFO} note="Note de calcul" />);
    return onChange;
}

describe("ScoreWeightsLib", () => {
    it("barème par défaut : bandeau « Barème par défaut », scénario coché, pas de bouton de retour", () => {
        renderLib(SCENARIOS[0]!.poids);

        expect(screen.getByRole("status")).toHaveTextContent("Barème par défaut");
        expect(screen.getByRole("radio", { name: /Équilibré/ })).toBeChecked();
        expect(screen.queryByRole("button", { name: "Barème par défaut" })).not.toBeInTheDocument();
    });

    it("scénario choisi : le bandeau le nomme et propose le retour au barème par défaut", () => {
        const onChange = renderLib(SCENARIOS[1]!.poids);

        expect(screen.getByRole("status")).toHaveTextContent("Votre choix : Tout sur A");
        fireEvent.click(screen.getByRole("button", { name: "Barème par défaut" }));
        expect(onChange).toHaveBeenCalledWith(SCENARIOS[0]!.poids);
    });

    it("barème réglé à la main : « Votre barème personnalisé », aucun scénario coché", () => {
        renderLib({ a: 5, b: 5, c: 0 });

        expect(screen.getByRole("status")).toHaveTextContent("Votre barème personnalisé");
        expect(screen.getAllByRole("radio").every((r) => !(r as HTMLInputElement).checked)).toBe(true);
    });

    it("choisir un scénario applique ses poids", () => {
        const onChange = renderLib(SCENARIOS[0]!.poids);

        fireEvent.click(screen.getByRole("radio", { name: /Tout sur A/ }));
        expect(onChange).toHaveBeenCalledWith(SCENARIOS[1]!.poids);
    });

    it("un curseur règle au point près le pourcentage de son thème, sans appliquer", () => {
        const onChange = renderLib({ a: 50, b: 25, c: 25 });

        const curseur = screen.getByRole("slider", { name: "Thème A" });
        expect(curseur).toHaveAttribute("aria-valuetext", "50 % du score");
        fireEvent.change(curseur, { target: { value: "21" } });
        expect(curseur).toHaveAttribute("aria-valuetext", "21 % du score");
        expect(onChange).not.toHaveBeenCalled();
    });

    it("−/+ retirent ou ajoutent un point, bornés à 0 et au maximum", () => {
        renderLib({ a: 50, b: 0, c: 50 });

        expect(screen.getByRole("button", { name: "Thème A : un point de plus" })).toBeDisabled();
        expect(screen.getByRole("button", { name: "Thème B : un point de moins" })).toBeDisabled();
        fireEvent.click(screen.getByRole("button", { name: "Thème A : un point de moins" }));
        expect(screen.getByRole("slider", { name: "Thème A" })).toHaveAttribute("aria-valuetext", "49 % du score");
    });

    it("barème appliqué : total à 100 %, rien à valider", () => {
        renderLib({ a: 50, b: 25, c: 25 });

        expect(screen.getByText("Total : 100 %")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Appliquer ce barème" })).not.toBeInTheDocument();
    });

    it("total différent de 100 % : avertissement et validation bloquée", () => {
        const onChange = renderLib({ a: 50, b: 25, c: 25 });

        fireEvent.change(screen.getByRole("slider", { name: "Thème A" }), { target: { value: "50" } });
        fireEvent.click(screen.getByRole("button", { name: "Thème B : un point de plus" }));
        expect(screen.getByText(/Total : 101 %/).parentElement).toHaveTextContent("1 point de trop");
        expect(screen.getByText(/Total : 101 %/).parentElement).toHaveTextContent("doit faire 100 %");
        const appliquer = screen.getByRole("button", { name: "Appliquer ce barème" });
        expect(appliquer).toBeDisabled();
        fireEvent.click(appliquer);
        expect(onChange).not.toHaveBeenCalled();

        fireEvent.click(screen.getByRole("button", { name: "Thème C : un point de moins" }));
        expect(screen.getByText(/Total : 100 %/).parentElement).not.toHaveTextContent("doit faire 100 %");
        fireEvent.click(screen.getByRole("button", { name: "Appliquer ce barème" }));
        expect(onChange).toHaveBeenCalledWith({ a: 50, b: 26, c: 24 });
    });

    it("total sous 100 % : il manque des points", () => {
        renderLib({ a: 50, b: 25, c: 25 });

        fireEvent.click(screen.getByRole("button", { name: "Thème C : un point de moins" }));
        expect(screen.getByText(/Total : 99 %/).parentElement).toHaveTextContent("il manque 1 point");
    });

    it("« Annuler » remet le réglage au barème appliqué", () => {
        renderLib({ a: 50, b: 25, c: 25 });

        fireEvent.click(screen.getByRole("button", { name: "Thème C : un point de moins" }));
        fireEvent.click(screen.getByRole("button", { name: "Annuler" }));
        expect(screen.getByText("Total : 100 %")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Appliquer ce barème" })).not.toBeInTheDocument();
    });
    it("le réglage thème par thème est replié par défaut et se déplie", () => {
        render(<ScoreWeightsLib themes={THEMES} scenarios={SCENARIOS} defaultScenarioId="defaut" poids={SCENARIOS[0]!.poids} onChange={jest.fn()} info={INFO} />);

        expect(screen.queryByRole("slider")).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Régler thème par thème" }));
        expect(screen.getAllByRole("slider")).toHaveLength(3);
    });

    it("recliquer le scénario appliqué remet le réglage à ses poids sans rien appliquer", () => {
        const onChange = renderLib(SCENARIOS[0]!.poids);

        fireEvent.click(screen.getByRole("button", { name: "Thème C : un point de moins" }));
        expect(screen.getByRole("button", { name: "Appliquer ce barème" })).toBeInTheDocument();
        fireEvent.click(screen.getByRole("radio", { name: /Équilibré/ }));
        expect(screen.queryByRole("button", { name: "Appliquer ce barème" })).not.toBeInTheDocument();
        expect(onChange).not.toHaveBeenCalled();
    });

    it("la bulle explique pourquoi le barème est laissé au choix", () => {
        renderLib(SCENARIOS[0]!.poids);

        fireEvent.click(screen.getByRole("button", { name: "Pourquoi choisir son barème ?" }));
        expect(screen.getByRole("note")).toHaveTextContent("choix politique");
    });

    it("affiche la note et le texte du barème par défaut reçus", () => {
        renderLib(SCENARIOS[0]!.poids);

        expect(screen.getByText("Note de calcul")).toBeInTheDocument();
        expect(screen.getByRole("status")).toHaveTextContent("Le barème proposé par défaut.");
    });
});
