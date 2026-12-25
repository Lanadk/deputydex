import React from "react";

const PREUVES = [
    { titre: "Le vrai graphique", texte: "Celui du site, avec le député ou le scrutin de votre choix.", couleur: "--chart-1" },
    { titre: "Le calcul, pas à pas", texte: "Sur un exemple réduit : ce qui est compté, ce qui est écarté.", couleur: "--chart-2" },
    { titre: "Le code exact", texte: "Les lignes qui font chaque étape, surlignées.", couleur: "--chart-3" },
    { titre: "Les choix et limites", texte: "La raison de chaque règle, et ce que le chiffre ne dit pas.", couleur: "--chart-5" },
];

export function Preuves() {
    return (
        <section aria-labelledby="methodologie-preuves" className="flex flex-col gap-5">
            <h2 id="methodologie-preuves" className="text-xl font-bold">Comment nous le démontrons</h2>
            <ol className="grid grid-cols-2 gap-6 lg:grid-cols-4">
                {PREUVES.map((preuve, i) => (
                    <li key={preuve.titre} className="flex flex-col gap-2 pt-4" style={{ borderTop: `3px solid var(${preuve.couleur})` }}>
                        <span className="text-sm font-bold text-subtitle-accent">{i + 1}</span>
                        <span className="font-semibold">{preuve.titre}</span>
                        <span className="text-sm leading-relaxed text-subtitle-accent">{preuve.texte}</span>
                    </li>
                ))}
            </ol>
        </section>
    );
}
