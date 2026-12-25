"use client";

import React from "react";
import { ListOrdered, X } from "lucide-react";
import {
    ArenaBadgeTooltipLib,
    ArenaBadgeTooltipLibProps,
} from "@/app/(ui)/components/arena/arena-badge-tooltip-lib";
import {
    ArenaFrameLib,
    ArenaFrameLibProps,
    ArenaFrameZoneLib,
    ArenaTone,
} from "@/app/(ui)/components/arena/arena-frame-lib";
import { ComingSoonLib } from "@/app/(ui)/component-library/molecules/coming-soon/coming-soon-lib";

export type { ArenaTone } from "@/app/(ui)/components/arena/arena-frame-lib";

/** Un badge de l'étui : variant, nom, règle, obtenu ou non (et quand). */
export type ArenaBadgeCaseItem = Omit<ArenaBadgeTooltipLibProps, "size" | "hideLabel" | "placement"> & {
    /** Clé stable du succès (ex. « tribun ») */
    id: string;
};

export type ArenaBadgeCaseLibProps = {
    /** Titre de l'étui (défaut : « Badges ») */
    title?: string;
    badges: ArenaBadgeCaseItem[];
    /** Taille de chaque badge, en px (défaut : 64) */
    badgeSize?: number;
    /** Nom sous chaque badge (défaut : non, il est dans la bulle) */
    showLabels?: boolean;
    /** Compteur « x / n obtenus » et sa barre (défaut : oui) */
    showProgress?: boolean;
    /** Texte quand il n'y a aucun badge */
    emptyLabel?: string;
    /**
     * Zone à gauche des badges (ex. carte de score). Avec `score` ou
     * `details`, l'étui devient une carte d'arène en trois zones.
     */
    score?: React.ReactNode;
    /**
     * Au-dessus des badges, dans la même zone (ex. chiffres clés), à droite du
     * score ; les badges, sans titre, sont dessous sur deux rangées.
     */
    highlights?: React.ReactNode;
    /**
     * Détail du score, ouvert (absent : fermé), dans la zone du score. Large :
     * la zone s'étend vers la droite, à la place des chiffres clés et des
     * badges, et le détail s'affiche à côté du score. Étroit : sous le score.
     */
    scoreDetails?: React.ReactNode;
    /** Titre du détail du score (facultatif) */
    scoreDetailsTitle?: string;
    /** Action au bout de la ligne du titre du détail (ex. lien de méthodologie) */
    scoreDetailsAction?: React.ReactNode;
    /** id du détail du score (cible du bouton qui l'ouvre, via aria-controls) */
    scoreDetailsId?: string;
    /**
     * Régles et état de chaque badge : un bouton de la zone des badges les ouvre
     * sur toute la largeur, à la place du score, des chiffres clés et des badges.
     */
    badgesRules?: React.ReactNode;
    /** Zone sous le score et les badges, sur toute la largeur (ex. détail du score). */
    details?: React.ReactNode;
    /** Titre de la zone des badges, quand il y a d'autres zones (défaut : « Badges ») */
    badgesTitle?: string;
    /** Zones floutées sous « Disponible bientôt » (contenu à venir). Absent : rien de flouté. */
    comingSoon?: ArenaComingSoon;
    /** Couleur du toit : `arene` rouge (défaut, député), `centre` bleu clair (groupe, façon centre de soins). */
    tone?: ArenaTone;
    /** Options du cadre : couleur libre et contenu du toit, place du médaillon, plots des zones */
    frame?: Pick<ArenaFrameLibProps, "roofColor" | "roof" | "emblem" | "studs">;
    className?: string;
};

export type ArenaZoneKind = "score" | "highlights" | "badges" | "details";

export type ArenaComingSoon = {
    /** Mention sur chaque zone floutée (défaut : « Disponible bientôt ») */
    label?: string;
    /** Intensité du flou, en px (défaut : 6 ; 2 à 3 = léger, on devine le contenu) */
    blur?: number;
    /** Zones à flouter (défaut : toutes) */
    zones?: ArenaZoneKind[];
};

/**
 * Étui à badges d'arène (organisme), dans le cadre d'arène (template
 * ArenaFrameLib) : compteur d'obtention sur le toit, badges dans une zone.
 * Chaque badge donne sa règle au survol et au clavier (ArenaBadgeTooltipLib).
 *
 * Seul, c'est un étui à badges. Avec `score` et / ou `details`, c'est une carte
 * d'arène : score à gauche, badges à droite, détail dessous sur toute la
 * largeur ; les zones s'empilent quand la carte est étroite. `scoreDetails`
 * étend la zone du score vers la droite, sur les badges (dessous en étroit).
 */
export function ArenaBadgeCaseLib({
    title = "Badges",
    badges,
    badgeSize = 64,
    showLabels = false,
    showProgress = true,
    emptyLabel = "Aucun badge pour le moment.",
    score,
    scoreDetails,
    scoreDetailsTitle,
    scoreDetailsAction,
    scoreDetailsId,
    highlights,
    badgesRules,
    details,
    badgesTitle = "Badges",
    comingSoon,
    tone = "arene",
    frame,
    className = "",
}: ArenaBadgeCaseLibProps) {
    const [reglesOuvertes, setReglesOuvertes] = React.useState(false);
    const multiZones = score != null || highlights != null || details != null;
    // À la fermeture, le dernier détail reste affiché le temps de l'animation
    // inverse, puis disparaît (fin de l'animation du détail).
    const [dernierDetail, setDernierDetail] = React.useState<React.ReactNode>(null);
    if (scoreDetails != null && scoreDetails !== dernierDetail) setDernierDetail(scoreDetails);
    const detailAffiche = scoreDetails ?? dernierDetail;
    // Le détail se place par rapport au score : sans score, il n'a pas de place.
    const detailsOuvert = score != null && detailAffiche != null;
    const fermeture = detailsOuvert && scoreDetails == null;
    // Largeur du score, mesurée carte fermée : ouverte, la carte s'étend mais
    // le score (et son bouton) garde exactement sa largeur, donc sa place.
    const scoreMainRef = React.useRef<HTMLDivElement>(null);
    const [largeurScore, setLargeurScore] = React.useState<number | null>(null);
    React.useLayoutEffect(() => {
        const el = scoreMainRef.current;
        if (el == null || detailsOuvert || typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(([entry]) => {
            if (entry) setLargeurScore(entry.borderBoxSize[0]?.inlineSize ?? entry.contentRect.width);
        });
        observer.observe(el);
        return () => observer.disconnect();
    }, [detailsOuvert, reglesOuvertes]);
    // Badges obtenus d'abord, non obtenus (grisés) à la fin ; ordre d'origine conservé dans chaque groupe.
    const ordered = [...badges.filter((b) => !b.locked), ...badges.filter((b) => b.locked)];
    const earned = badges.filter((b) => !b.locked).length;
    const total = badges.length;
    const percent = total > 0 ? Math.round((100 * earned) / total) : 0;
    const reglesId = React.useId();
    const reglesVisibles = reglesOuvertes && badgesRules != null && total > 0;
    const libelleRegles = reglesVisibles ? "Fermer les règles des badges" : "Voir les règles des badges";
    // Le bouton change de place à l'ouverture : le focus le suit.
    const boutonReglesRef = React.useRef<HTMLButtonElement>(null);
    const reglesBasculees = React.useRef(false);
    React.useEffect(() => {
        if (reglesBasculees.current) boutonReglesRef.current?.focus();
    }, [reglesOuvertes]);
    const boutonRegles = badgesRules != null && total > 0 && (
        <button
            ref={boutonReglesRef}
            type="button"
            className="arena-badge-case-lib__rules-btn"
            onClick={() => {
                reglesBasculees.current = true;
                setReglesOuvertes((ouvert) => !ouvert);
            }}
            aria-expanded={reglesVisibles}
            aria-controls={reglesVisibles ? reglesId : undefined}
            aria-label={libelleRegles}
            title={libelleRegles}
        >
            {reglesVisibles ? <X aria-hidden="true" size={16} /> : <ListOrdered aria-hidden="true" size={16} />}
        </button>
    );
    const flou = (kind: ArenaZoneKind) =>
        comingSoon != null && (comingSoon.zones ?? ["score", "highlights", "badges", "details"]).includes(kind)
            ? { label: comingSoon.label, blur: comingSoon.blur }
            : undefined;

    const avecFlou = (kind: ArenaZoneKind, contenu: React.ReactNode) => {
        const f = flou(kind);
        return f ? <ComingSoonLib label={f.label} blur={f.blur}>{contenu}</ComingSoonLib> : contenu;
    };

    const grille = total === 0 ? (
        <p className="arena-badge-case-lib__empty">{emptyLabel}</p>
    ) : (
        <ul
            className="arena-badge-case-lib__grid"
            style={{
                "--arena-badge-case-size": `${badgeSize}px`,
                // Carte d'arène : deux rangées au plus quand la place le permet,
                // pour que les badges occupent la hauteur à côté de la zone score.
                ...(score != null && { "--arena-badge-case-cols": Math.ceil(total / 2) }),
            } as React.CSSProperties}
        >
            {ordered.map(({ id, ...badge }) => (
                <li key={id} className="arena-badge-case-lib__slot">
                    <ArenaBadgeTooltipLib {...badge} size={badgeSize} hideLabel={!showLabels} placement="bottom" />
                </li>
            ))}
        </ul>
    );

    const progression = showProgress && total > 0 && (
        <div className="arena-badge-case-lib__progress">
            <span className="arena-badge-case-lib__count">
                {earned} / {total} obtenus
            </span>
            <span
                className="arena-badge-case-lib__bar"
                role="progressbar"
                aria-label="Badges obtenus"
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={earned}
            >
                <span className="arena-badge-case-lib__bar-fill" style={{ width: `${percent}%` }} />
            </span>
        </div>
    );

    return (
        <ArenaFrameLib
            {...frame}
            title={title}
            tone={tone}
            headerAside={progression}
            aside={score != null && !reglesVisibles}
            className={[
                "arena-badge-case-lib",
                detailsOuvert ? "arena-badge-case-lib--score-details" : "",
                fermeture ? "arena-badge-case-lib--score-details-fermeture" : "",
                className,
            ].filter(Boolean).join(" ")}
        >
            {reglesVisibles && (
                <ArenaFrameZoneLib fullWidth className="arena-badge-case-lib__zone--rules">
                    <div id={reglesId} className="arena-badge-case-lib__rules">
                        <h4 className="arena-badge-case-lib__rules-title">{badgesTitle}</h4>
                        {boutonRegles}
                        {badgesRules}
                    </div>
                </ArenaFrameZoneLib>
            )}

            {!reglesVisibles && score != null && (
                <ArenaFrameZoneLib centered comingSoon={flou("score")} className="arena-badge-case-lib__zone--score">
                    <div
                        className="arena-badge-case-lib__score-row"
                        style={largeurScore == null ? undefined : ({ "--arena-score-main-largeur": `${largeurScore}px` } as React.CSSProperties)}
                    >
                        <div ref={scoreMainRef} className="arena-badge-case-lib__score-main">{score}</div>
                        {detailsOuvert && (
                            <section
                                id={scoreDetailsId}
                                aria-label={scoreDetailsTitle ?? "Détail du score"}
                                aria-hidden={fermeture || undefined}
                                className="arena-badge-case-lib__score-details"
                                onAnimationEnd={(e) => {
                                    if (fermeture && e.target === e.currentTarget) setDernierDetail(null);
                                }}
                            >
                                {(scoreDetailsTitle || scoreDetailsAction) && (
                                    <div className="arena-badge-case-lib__score-details-head">
                                        {scoreDetailsTitle && <h4 className="arena-badge-case-lib__score-details-title">{scoreDetailsTitle}</h4>}
                                        {scoreDetailsAction && <div className="arena-badge-case-lib__score-details-action">{scoreDetailsAction}</div>}
                                    </div>
                                )}
                                {detailAffiche}
                            </section>
                        )}
                    </div>
                </ArenaFrameZoneLib>
            )}

            {reglesVisibles ? null : highlights != null ? (
                // Highlights et badges dans la même zone ; chacun flouté à part,
                // le flou d'une zone entière cacherait aussi l'autre.
                <ArenaFrameZoneLib className="arena-badge-case-lib__zone--badges arena-badge-case-lib__zone--with-highlights">
                    <div className="arena-badge-case-lib__highlights">{avecFlou("highlights", highlights)}</div>
                    <div className="arena-badge-case-lib__badges">{boutonRegles}{avecFlou("badges", grille)}</div>
                </ArenaFrameZoneLib>
            ) : (
                <ArenaFrameZoneLib title={multiZones ? badgesTitle : undefined} comingSoon={flou("badges")} className="arena-badge-case-lib__zone--badges">
                    {boutonRegles}
                    {grille}
                </ArenaFrameZoneLib>
            )}

            {details != null && (
                <ArenaFrameZoneLib fullWidth comingSoon={flou("details")} className="arena-badge-case-lib__zone--details">
                    {details}
                </ArenaFrameZoneLib>
            )}
        </ArenaFrameLib>
    );
}
