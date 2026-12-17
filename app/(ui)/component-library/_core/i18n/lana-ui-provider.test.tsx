import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import {
    LanaUIProvider,
    mergeLabels,
    useLanaLabels,
    useLanaLocale,
} from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";
import { LANA_LABELS_EN, LANA_LABELS_FR } from "@/app/(ui)/component-library/_core/i18n/lana-labels";

function Sonde() {
    const labels = useLanaLabels();
    const locale = useLanaLocale();
    return (
        <p>
            {labels.common.loading} | {labels.common.noData} | {labels.chart.showAll} | {locale}
        </p>
    );
}

describe("mergeLabels", () => {
    it("sans surcharge : le jeu de base tel quel", () => {
        expect(mergeLabels(LANA_LABELS_FR)).toBe(LANA_LABELS_FR);
    });

    it("surcharge partielle d'un groupe : les autres libellés du groupe et les autres groupes restent", () => {
        const merged = mergeLabels(LANA_LABELS_FR, { common: { loading: "Patientez" } });

        expect(merged.common.loading).toBe("Patientez");
        expect(merged.common.noData).toBe(LANA_LABELS_FR.common.noData);
        expect(merged.chart).toEqual(LANA_LABELS_FR.chart);
        expect(LANA_LABELS_FR.common.loading).toBe("Chargement…");
    });

    it("un groupe à undefined dans la surcharge est ignoré", () => {
        const merged = mergeLabels(LANA_LABELS_FR, { common: undefined });
        expect(merged.common).toEqual(LANA_LABELS_FR.common);
    });
});

describe("jeux de libellés", () => {
    it("l'anglais a exactement les mêmes clés que le français", () => {
        const cles = (o: object): string[] =>
            Object.entries(o).flatMap(([k, v]) => (v !== null && typeof v === "object" ? cles(v).map((c) => `${k}.${c}`) : [k]));
        expect(cles(LANA_LABELS_EN).sort()).toEqual(cles(LANA_LABELS_FR).sort());
    });
});

describe("LanaUIProvider", () => {
    it("sans provider : français, fr-FR", () => {
        render(<Sonde />);
        expect(screen.getByText("Chargement… | Aucune donnée | Tout afficher | fr-FR")).toBeInTheDocument();
    });

    it("provider sans option : mêmes valeurs par défaut", () => {
        render(<LanaUIProvider><Sonde /></LanaUIProvider>);
        expect(screen.getByText("Chargement… | Aucune donnée | Tout afficher | fr-FR")).toBeInTheDocument();
    });

    it("jeu de base anglais, une surcharge et une locale", () => {
        render(
            <LanaUIProvider base={LANA_LABELS_EN} labels={{ chart: { showAll: "Everything" } }} locale="en-GB">
                <Sonde />
            </LanaUIProvider>,
        );
        expect(
            screen.getByText(`${LANA_LABELS_EN.common.loading} | ${LANA_LABELS_EN.common.noData} | Everything | en-GB`),
        ).toBeInTheDocument();
    });
});
