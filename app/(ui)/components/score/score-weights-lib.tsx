"use client";

import React, { useId, useState } from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { AccordionLib } from "@/app/(ui)/component-library/molecules/accordion/accordion-lib";
import { HeadingInfoLib } from "@/app/(ui)/component-library/molecules/heading-info/heading-info-lib";
import { RadioCardsLib } from "@/app/(ui)/component-library/molecules/radio-cards/radio-cards-lib";
import { RangeStepperLib } from "@/app/(ui)/component-library/molecules/range-stepper/range-stepper-lib";
import { StatusBannerLib } from "@/app/(ui)/component-library/molecules/status-banner/status-banner-lib";
import { TargetTotalLib } from "@/app/(ui)/component-library/molecules/target-total/target-total-lib";

/** Poids de chaque thème, par id, en % du score : un barème appliqué fait 100. */
export type PoidsScore = Readonly<Record<string, number>>;

export type ThemeScore = {
    id: string;
    label: string;
    /** Ce que le thème mesure, en une phrase. */
    description?: string;
};

export type ScenarioScore = {
    id: string;
    label: string;
    /** Ce que le scénario privilégie, en une ou deux phrases. */
    description: string;
    poids: PoidsScore;
};

type ScoreWeightsLibProps = {
    themes: ThemeScore[];
    /** Poids appliqués au score affiché (total de 100). */
    poids: PoidsScore;
    /** Scénarios proposés, dans l'ordre d'affichage. */
    scenarios: ScenarioScore[];
    /** Id du scénario qui sert de barème par défaut (bouton « Revenir au barème par défaut »). */
    defaultScenarioId: string;
    /** Appelé avec un barème de 100 % : scénario choisi, ou réglage thème par thème validé. */
    onChange: (poids: PoidsScore) => void;
    /** Réglage thème par thème déplié au premier affichage (défaut : replié, les scénarios suffisent souvent). */
    reglagesOuverts?: boolean;
    /** Poids maximal d'un thème sur son curseur (défaut : 50). */
    poidsMax?: number;
    /** Contenu de la bulle d'information du titre : pourquoi le barème est laissé au choix. */
    info: React.ReactNode;
    /** Nom accessible et titre de la bulle. */
    infoLabel?: string;
    /** Phrase sous le total du réglage thème par thème (ex. règle de classement). */
    note?: React.ReactNode;
    /** Texte du bandeau quand le barème par défaut est appliqué. */
    defaultStatusText?: string;
    title?: string;
    className?: string;
};

const PAS_CURSEUR = 1;

const valeurPoids = (poids: PoidsScore, id: string) => Math.max(0, poids[id] ?? 0);

/** Somme des poids des thèmes, en % (100 pour un barème complet). */
export function totalPoids(poids: PoidsScore, ids: readonly string[]): number {
    return Math.round(ids.reduce((s, id) => s + valeurPoids(poids, id), 0) * 10) / 10;
}

/** Mêmes poids, thème par thème. */
export function memesPoids(a: PoidsScore, b: PoidsScore, ids: readonly string[]): boolean {
    return ids.every((id) => valeurPoids(a, id) === valeurPoids(b, id));
}

/** Part de chaque thème dans le score, en %, à un chiffre après la virgule ; 0 partout si rien ne compte. */
export function partsPoids(poids: PoidsScore, ids: readonly string[]): Record<string, number> {
    const valeur = (id: string) => Math.max(0, poids[id] ?? 0);
    const total = ids.reduce((s, id) => s + valeur(id), 0);
    return Object.fromEntries(ids.map((id) => [id, total > 0 ? Math.round((valeur(id) * 1000) / total) / 10 : 0]));
}

/** Même barème : mêmes parts pour chaque thème (les poids [2, 1] et [20, 10] sont équivalents). */
export function memesParts(a: PoidsScore, b: PoidsScore, ids: readonly string[]): boolean {
    const pa = partsPoids(a, ids);
    const pb = partsPoids(b, ids);
    return ids.every((id) => pa[id] === pb[id]);
}

/** Scénario dont le barème est celui des poids donnés ; null pour un barème réglé à la main. */
export function scenarioActif(poids: PoidsScore, scenarios: readonly ScenarioScore[], ids: readonly string[]): ScenarioScore | null {
    return scenarios.find((s) => memesParts(poids, s.poids, ids)) ?? null;
}

const formatPart = (part: number) => `${part.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %`;

const ID_REGLAGES = "reglages";

/**
 * Réglage du barème d'un score : des scénarios prêts à l'emploi, appliqués
 * d'un clic, et un curseur par thème : ce réglage est un brouillon, validé
 * seulement quand le total fait 100 %. Un bandeau dit toujours quel barème
 * est appliqué et qu'il se modifie ; une bulle (`info`) explique pourquoi le
 * barème est laissé au choix.
 */
export function ScoreWeightsLib({
    themes,
    poids,
    scenarios,
    defaultScenarioId,
    onChange,
    reglagesOuverts = false,
    poidsMax = 50,
    info,
    infoLabel = "Pourquoi choisir son barème ?",
    note,
    defaultStatusText = "Le barème proposé par défaut. Choisissez un scénario ou réglez les poids : le score suivra.",
    title = "Votre barème",
    className = "",
}: ScoreWeightsLibProps) {
    const ids = themes.map((t) => t.id);
    const actif = scenarioActif(poids, scenarios, ids);
    const parDefaut = actif?.id === defaultScenarioId;
    const scenarioDefaut = scenarios.find((s) => s.id === defaultScenarioId);
    const titreId = useId();

    // Brouillon du réglage thème par thème, remis aux poids appliqués quand ils changent.
    const [brouillon, setBrouillon] = useState<PoidsScore>(poids);
    const [poidsVus, setPoidsVus] = useState<PoidsScore>(poids);
    if (poidsVus !== poids) {
        setPoidsVus(poids);
        setBrouillon(poids);
    }

    const statut = parDefaut
        ? { label: "Barème par défaut", text: defaultStatusText }
        : actif
            ? { label: `Votre choix : ${actif.label}`, text: "Le score affiché suit ce scénario. Modifiable à tout moment." }
            : { label: "Votre barème personnalisé", text: "Le score affiché suit les poids que vous avez réglés. Modifiable à tout moment." };

    const choisirScenario = (id: string) => {
        const scenario = scenarios.find((s) => s.id === id);
        if (!scenario) return;
        setBrouillon(scenario.poids);
        if (actif?.id !== id) onChange(scenario.poids);
    };

    const reglages = (
        <>
            <ul className="score-weights__themes">
                {themes.map((t) => {
                    const valeur = valeurPoids(brouillon, t.id);
                    return (
                        <li key={t.id}>
                            <RangeStepperLib
                                label={t.label}
                                description={t.description}
                                value={valeur}
                                max={poidsMax}
                                step={PAS_CURSEUR}
                                onChange={(v) => setBrouillon((b) => ({ ...b, [t.id]: v }))}
                                valueLabel={valeur === 0 ? "non compté" : formatPart(valeur)}
                                muted={valeur === 0}
                                valueText={valeur === 0 ? "non compté" : `${formatPart(valeur)} du score`}
                                decrementLabel={`${t.label} : un point de moins`}
                                incrementLabel={`${t.label} : un point de plus`}
                            />
                        </li>
                    );
                })}
            </ul>
            <TargetTotalLib
                className="score-weights__total"
                total={totalPoids(brouillon, ids)}
                hint="Le barème doit faire 100 % pour être appliqué."
                dirty={!memesPoids(brouillon, poids, ids)}
                applyLabel="Appliquer ce barème"
                onApply={() => onChange(brouillon)}
                onCancel={() => setBrouillon(poids)}
            />
            {note && <p className="score-weights__note">{note}</p>}
        </>
    );

    return (
        <section className={`score-weights ${className}`} aria-labelledby={titreId}>
            <HeadingInfoLib
                id={titreId}
                title={title}
                icon={SlidersHorizontal}
                infoLabel={infoLabel}
                info={
                    <>
                        <span className="block font-semibold">{infoLabel}</span>
                        <span className="mt-1 block">{info}</span>
                    </>
                }
            />

            <StatusBannerLib
                label={statut.label}
                text={statut.text}
                highlighted={!parDefaut}
                action={!parDefaut && scenarioDefaut
                    ? { text: "Barème par défaut", icon: RotateCcw, onClick: () => onChange(scenarioDefaut.poids) }
                    : undefined}
            />

            <RadioCardsLib
                legend="Scénarios"
                options={scenarios.map((s) => ({
                    id: s.id,
                    label: s.label,
                    description: s.description,
                    badge: s.id === defaultScenarioId ? "par défaut" : undefined,
                }))}
                value={actif?.id ?? null}
                onSelect={choisirScenario}
            />

            <AccordionLib
                items={[{ id: ID_REGLAGES, title: "Régler thème par thème", content: reglages }]}
                defaultOpenIds={reglagesOuverts ? [ID_REGLAGES] : []}
            />
        </section>
    );
}