"use client";

import React from "react";
import { ScoreWeightsLib, type ScenarioScore } from "@/app/(ui)/component-library/organisms/score-weights/score-weights-lib";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { SpinnerLib } from "@/app/(ui)/component-library/molecules/spinner/spinner-lib";
import type { ScoreBareme } from "@/app/(ui)/components/score/use-score-bareme";
import type { ScoreBaremeDTO } from "@/app/domains/deputes/dto/score-bareme.dto";
import { SEUIL_POIDS_CLASSES } from "@/app/domains/deputes/score-personnalise";

const ID_DEFAUT = "defaut";

const INFO_BAREME = (
    <>
        Noter un député, c&apos;est décider ce qui compte : voter, amender, questionner le Gouvernement, siéger en
        commission… Imposer un barème unique et figé serait un choix politique présenté comme une mesure neutre.
        <span className="mt-1 block">
            DeputyDex propose un barème par défaut et des scénarios, et laisse chacun régler les poids à sa main. Le
            score affiché est toujours celui du barème que vous avez choisi.
        </span>
    </>
);

const NOTE_SEUIL = `Un député n'a de score que s'il est classé sur au moins ${SEUIL_POIDS_CLASSES} % du poids.`;

// À terme dans un référentiel de deputydex-data, comme les thèmes : ces
// scénarios sont ici pour tester le barème choisi.
const SCENARIOS: (ScenarioScore & { poids: Record<string, number> })[] = [
    {
        id: "presence",
        label: "Présence et votes",
        description: "Ce qui compte : être là quand l'Assemblée décide, en séance comme en commission.",
        poids: { votes_solennels: 40, scrutins_ordinaires: 30, commission: 30 },
    },
    {
        id: "legislateur",
        label: "Faire la loi",
        description: "Écrire et améliorer les textes : amendements adoptés, rapports, amendements déposés.",
        poids: { amendements_adoptes: 35, rapports: 30, amendements_deposes: 25, commission: 10 },
    },
    {
        id: "controle",
        label: "Contrôler le Gouvernement",
        description: "Questionner et débattre : questions au Gouvernement et prises de parole en séance.",
        poids: { questions: 50, interventions: 35, votes_solennels: 15 },
    },
];

/**
 * Scénarios proposés pour les thèmes du barème : le barème par défaut, les
 * scénarios dont tous les thèmes existent et totalisent 100, puis « Tout à
 * égalité ».
 */
export function scenariosDuBareme(bareme: ScoreBaremeDTO): ScenarioScore[] {
    const ids = bareme.themes.map((t) => t.id);
    const complet = (poids: Record<string, number>) => Object.fromEntries(ids.map((id) => [id, poids[id] ?? 0]));
    const valide = (poids: Record<string, number>) =>
        Object.keys(poids).every((id) => ids.includes(id)) && Math.abs(Object.values(poids).reduce((s, p) => s + p, 0) - 100) < 0.05;

    const part = ids.length > 0 ? Math.round(1000 / ids.length) / 10 : 0;
    const egalite = ids.length > 0 && Math.abs(part * ids.length - 100) < 0.05
        ? [{ id: "egalite", label: "Tout à égalité", description: "Aucun thème ne compte plus qu'un autre.", poids: complet(Object.fromEntries(ids.map((id) => [id, part]))) }]
        : [];

    return [
        {
            id: ID_DEFAUT,
            label: "Équilibré",
            description: "Le barème de DeputyDex : le vote d'abord, puis la commission, puis chaque forme d'initiative.",
            poids: complet(Object.fromEntries(bareme.themes.map((t) => [t.id, t.poids]))),
        },
        ...SCENARIOS.filter((s) => valide(s.poids)).map((s) => ({ ...s, poids: complet(s.poids) })),
        ...egalite,
    ];
}

/** Réglage du barème du score, branché sur le barème enregistré de l'utilisateur. */
export function ScoreBaremePanel({ score, className }: { score: ScoreBareme; className?: string }) {
    const { bareme, poids, appliquer } = score;
    if (bareme.error) return <ErrorStateLib message="Impossible de charger le barème du score." onRetry={bareme.retry} />;
    if (!bareme.data || poids === null) return <div className="flex justify-center p-6"><SpinnerLib /></div>;

    return (
        <ScoreWeightsLib
            className={className}
            themes={bareme.data.themes}
            scenarios={scenariosDuBareme(bareme.data)}
            defaultScenarioId={ID_DEFAUT}
            poids={poids}
            onChange={appliquer}
            info={INFO_BAREME}
            note={NOTE_SEUIL}
            defaultStatusText="Le barème proposé par DeputyDex. Choisissez un scénario ou réglez les poids : le score suivra."
        />
    );
}
