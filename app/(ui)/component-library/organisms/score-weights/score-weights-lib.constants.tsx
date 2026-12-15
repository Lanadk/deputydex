"use client";

import React, { useState } from "react";
import { PoidsScore, ScenarioScore, ScoreWeightsLib, ThemeScore } from "@/app/(ui)/component-library/organisms/score-weights/score-weights-lib";

export const THEMES_DEMO: ThemeScore[] = [
    { id: "votes_solennels", label: "Votes solennels", description: "Votes exprimés parmi les votes solennels où il pouvait voter." },
    { id: "scrutins_ordinaires", label: "Scrutins ordinaires", description: "Votes exprimés parmi les scrutins publics ordinaires où il pouvait voter." },
    { id: "commission", label: "Travail en commission", description: "Réunions de commission où il est noté présent, parmi celles où il est convoqué." },
    { id: "interventions", label: "Interventions en séance", description: "Prises de parole dans l'hémicycle, par mois de mandat." },
    { id: "questions", label: "Questions au Gouvernement", description: "Questions écrites et orales posées, par mois de mandat." },
    { id: "amendements_deposes", label: "Amendements déposés", description: "Amendements dont il est l'auteur, par mois de mandat." },
    { id: "amendements_adoptes", label: "Amendements adoptés", description: "Amendements dont il est l'auteur et qui ont été adoptés, par mois de mandat." },
    { id: "rapports", label: "Rapports", description: "Textes dont il a été nommé rapporteur, par an de mandat." },
];

const tous = (poids: Record<string, number>): PoidsScore =>
    Object.fromEntries(THEMES_DEMO.map((t) => [t.id, poids[t.id] ?? 0]));

export const SCENARIOS_DEMO: ScenarioScore[] = [
    {
        id: "deputydex",
        label: "Équilibré",
        description: "Le vote d'abord, puis la commission, puis chaque forme d'initiative à parts égales.",
        poids: tous({ votes_solennels: 20, scrutins_ordinaires: 15, commission: 15, interventions: 10, questions: 10, amendements_deposes: 10, amendements_adoptes: 10, rapports: 10 }),
    },
    {
        id: "presence",
        label: "Présence et votes",
        description: "Ce qui compte : être là quand l'Assemblée décide, en séance comme en commission.",
        poids: tous({ votes_solennels: 40, scrutins_ordinaires: 30, commission: 30 }),
    },
    {
        id: "legislateur",
        label: "Faire la loi",
        description: "Écrire et améliorer les textes : amendements adoptés, rapports, amendements déposés.",
        poids: tous({ amendements_adoptes: 35, rapports: 30, amendements_deposes: 25, commission: 10 }),
    },
    {
        id: "controle",
        label: "Contrôler le Gouvernement",
        description: "Questionner et débattre : questions au Gouvernement et prises de parole en séance.",
        poids: tous({ questions: 50, interventions: 35, votes_solennels: 15 }),
    },
    {
        id: "egalite",
        label: "Tout à égalité",
        description: "Aucun thème ne compte plus qu'un autre : chacun pèse un huitième du score.",
        poids: tous({ votes_solennels: 12.5, scrutins_ordinaires: 12.5, commission: 12.5, interventions: 12.5, questions: 12.5, amendements_deposes: 12.5, amendements_adoptes: 12.5, rapports: 12.5 }),
    },
];

const DEFAUT = SCENARIOS_DEMO[0]!;

function Demo({ initial, reglagesOuverts }: { initial: PoidsScore; reglagesOuverts?: boolean }) {
    const [poids, setPoids] = useState<PoidsScore>(initial);
    return (
        <div className="w-full min-w-0 max-w-3xl">
            <ScoreWeightsLib
                themes={THEMES_DEMO}
                scenarios={SCENARIOS_DEMO}
                defaultScenarioId={DEFAUT.id}
                poids={poids}
                onChange={setPoids}
                reglagesOuverts={reglagesOuverts}
                info="Décider ce qui compte dans un score est un choix : des scénarios sont proposés, et chacun peut régler les poids."
                note="Exemple de note : une règle de calcul à rappeler sous le total."
            />
        </div>
    );
}

const CODE_BASE = `const [poids, setPoids] = useState(scenarioParDefaut.poids);

<ScoreWeightsLib
  themes={themes}            // { id, label, description? }[]
  scenarios={scenarios}      // { id, label, description, poids }[]
  defaultScenarioId="deputydex"
  poids={poids}
  onChange={setPoids}
  info="Pourquoi le barème est laissé au choix…"   // contenu de la bulle du titre
  note="Règle de calcul rappelée sous le total"      // facultatif
  defaultStatusText="Le barème proposé par défaut…" // facultatif
/>`;

const CODE_PERSO = `// Poids réglés à la main : aucun scénario ne correspond,
// le bandeau l'annonce et propose de revenir au barème par défaut.
<ScoreWeightsLib ... poids={{ ...scenarioParDefaut.poids, questions: 20, interventions: 0 }} reglagesOuverts />`;

export const getScoreWeightsSections = () => [
    {
        title: "Barème par défaut : scénarios (deux colonnes sur mobile), réglage thème par thème replié, bulle « Pourquoi choisir son barème ? »",
        code: CODE_BASE,
        component: <Demo initial={DEFAUT.poids} />,
    },
    {
        title: "Barème personnalisé, réglage déplié (reglagesOuverts) : bandeau mis en avant et retour au barème par défaut",
        code: CODE_PERSO,
        component: <Demo initial={{ ...DEFAUT.poids, questions: 20, interventions: 0 }} reglagesOuverts />,
    },
];
