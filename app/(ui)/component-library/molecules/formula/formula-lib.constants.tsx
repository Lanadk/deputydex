import React from "react";
import { FormulaLib } from "@/app/(ui)/component-library/molecules/formula/formula-lib";

const CODE_FRACTION = `<FormulaLib
  label="Taux de présence"
  result="τ"
  numerator="Σ_{d,j} 𝟙[A_{d,j} ∧ P_{d,j}]"
  denominator="Σ_{d,j} 𝟙[A_{d,j}]"
  factor="× 100"
  legend={[
    { symbol: "d, j", description: "une personne, un jour" },
    { symbol: "A_{d,j}", description: "la personne d est attendue le jour j" },
    { symbol: "P_{d,j}", description: "la personne d est présente le jour j" },
  ]}
/>
`;

const CODE_SIMPLE = `<FormulaLib
  result="N_{j}"
  numerator="Σ_{d} 𝟙[P_{d,j}]"
  legend={[{ symbol: "N_{j}", description: "nombre de personnes présentes le jour j" }]}
  note="Une personne compte une fois, quel que soit le nombre de ses passages ce jour-là."
/>
`;

export const getFormulaSections = () => [
    {
        title: "Fraction, facteur et légende",
        code: CODE_FRACTION,
        component: (
            <FormulaLib
                label="Taux de présence"
                result="τ"
                numerator="Σ_{d,j} 𝟙[A_{d,j} ∧ P_{d,j}]"
                denominator="Σ_{d,j} 𝟙[A_{d,j}]"
                factor="× 100"
                legend={[
                    { symbol: "d, j", description: "une personne, un jour" },
                    { symbol: "A_{d,j}", description: "la personne d est attendue le jour j" },
                    { symbol: "P_{d,j}", description: "la personne d est présente le jour j" },
                ]}
            />
        ),
    },
    {
        title: "Expression sans fraction, avec note",
        code: CODE_SIMPLE,
        component: (
            <FormulaLib
                result="N_{j}"
                numerator="Σ_{d} 𝟙[P_{d,j}]"
                legend={[{ symbol: "N_{j}", description: "nombre de personnes présentes le jour j" }]}
                note="Une personne compte une fois, quel que soit le nombre de ses passages ce jour-là."
            />
        ),
    },
];
