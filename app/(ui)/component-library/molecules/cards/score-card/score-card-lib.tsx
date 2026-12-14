import React from "react";
import { ChevronRight, ListOrdered } from "lucide-react";
import { ComingSoonLib } from "@/app/(ui)/component-library/molecules/coming-soon/coming-soon-lib";
import { ScoreCardBadge } from "@/app/(ui)/component-library/template/sections/block-section/card-config.types";

/**
 * Paliers de rareté du score (seuils du barème des « parses », sur 100), du
 * plus haut au plus bas : `min` = score minimal du palier. Couleurs du barème
 * Warcraft Logs (gris, vert, bleu, violet, orange, rose, doré : variables
 * --parse-*, par thème). Le chiffre et le verdict portent l'information, la
 * couleur n'est qu'un repère.
 */
export const PALIERS_SCORE = [
    { min: 100, nom: "Parfait", couleur: "var(--parse-parfait)" },
    { min: 99, nom: "Mythique", couleur: "var(--parse-mythique)" },
    { min: 95, nom: "Légendaire", couleur: "var(--parse-legendaire)" },
    { min: 75, nom: "Épique", couleur: "var(--parse-epique)" },
    { min: 50, nom: "Rare", couleur: "var(--parse-rare)" },
    { min: 25, nom: "Inhabituel", couleur: "var(--parse-inhabituel)" },
    { min: 0, nom: "Commun", couleur: "var(--parse-commun)" },
] as const;

export type PalierScore = (typeof PALIERS_SCORE)[number];

/** Palier d'un score ramené sur 100 ; null sans score. */
export function palierScore(score: number | null, max = 100): PalierScore | null {
    if (score == null) return null;
    const sur100 = (score / max) * 100;
    return PALIERS_SCORE.find((p) => Math.max(0, sur100) >= p.min) ?? null;
}

/** Couleur de la jauge (et des barres de détail) : celle du palier du score. */
export function couleurScore(score: number | null, max = 100): string {
    return palierScore(score, max)?.couleur ?? "var(--surface-3)";
}

/**
 * Style d'un chiffre de score (classe `score-chiffre`) : passe la couleur du
 * palier en `--score-couleur`. En thème clair le chiffre en prend la couleur ;
 * en thème sombre il est blanc, cerné de cette couleur.
 */
export function styleChiffreScore(score: number | null, max = 100): React.CSSProperties | undefined {
    if (score == null) return undefined;
    return { "--score-couleur": couleurScore(score, max) } as React.CSSProperties;
}

type ScoreCardLibProps = {
    /** Score affiché ; null = pas de donnée. */
    score: number | null;
    /** Échelle du score (défaut : 100). */
    max?: number;
    /** Titre de la carte (ex. « Score d'activité »). */
    title: string;
    /** Lecture du score en quelques mots (ex. « Actif »). */
    verdict?: string;
    /** Phrase sous le verdict (ex. « Mieux que 64 % des députés »). */
    caption?: string;
    /** Badge en tête de carte (ex. « Aperçu »). */
    badge?: string;
    /**
     * Lien vers le classement complet, sous la légende : `label` (ex. le rang,
     * « 12e sur 650 ») puis « Voir le classement ».
     */
    classement?: { label?: string | null; href: string };
    /** Badges obtenus, listés sous le verdict ; la description sert d'info-bulle. */
    badges?: ScoreCardBadge[];
    /** Sans cadre (bordure, fond, marge) : pour la poser dans un conteneur qui a le sien. */
    bare?: boolean;
    /**
     * Bouton rond en haut à droite, qui ouvre ou ferme le détail du score
     * (affiché ailleurs, par le parent). Absent : pas de bouton.
     */
    onToggleDetails?: () => void;
    /** Détail ouvert : le bouton le dit (aria-expanded) et propose de le fermer. */
    detailsOpen?: boolean;
    /** id de l'élément qui porte le détail (aria-controls). */
    detailsId?: string;
    /**
     * Score à venir : jauge, verdict, légende et badges floutés sous une
     * mention ; le titre, le badge et le bouton restent nets et utilisables.
     */
    comingSoon?: { label?: string; blur?: number };
    className?: string;
};

const RAYON = 52;
const CIRCONFERENCE = 2 * Math.PI * RAYON;

/**
 * Carte d'un score sur `max` : jauge circulaire, chiffre au centre, verdict,
 * légende et badges ; avec `onToggleDetails`, un bouton rond en haut à droite
 * ouvre le détail. La jauge est décorative (aria-hidden) : le texte suffit à
 * la lire. La carte garde la hauteur de son contenu : placée à côté de blocs
 * qui s'agrandissent (accordéon déplié), elle ne s'étire pas avec eux.
 */
export const ScoreCardLib: React.FC<ScoreCardLibProps> = ({
    score,
    max = 100,
    title,
    verdict,
    caption,
    badge,
    badges = [],
    classement,
    bare = false,
    onToggleDetails,
    detailsOpen = false,
    detailsId,
    comingSoon,
    className = "",
}) => {
    const cadre = bare ? "" : "border border-main rounded-lg bg-surface-2 p-5";
    const corps = <ScoreCardCorps score={score} max={max} verdict={verdict} caption={caption} classement={classement} badges={badges} />;

    return (
        <div className={`score-card ${cadre} flex flex-col items-center gap-3 text-center ${className}`}>
            <div className="flex w-full items-center justify-between gap-2">
                <h3 className="text-sm font-bold uppercase tracking-wide text-left">{title}</h3>
                <div className="flex items-center gap-2">
                    {badge && <span className="score-card__badge">{badge}</span>}
                    {onToggleDetails && (
                        <button
                            type="button"
                            className="score-card__details-btn"
                            onClick={onToggleDetails}
                            aria-expanded={detailsOpen}
                            aria-controls={detailsId}
                            aria-label={detailsOpen ? "Fermer le détail du score" : "Voir le détail du score"}
                            title={detailsOpen ? "Fermer le détail du score" : "Voir le détail du score"}
                        >
                            <ListOrdered aria-hidden="true" size={16} />
                        </button>
                    )}
                </div>
            </div>

            {comingSoon ? (
                <ComingSoonLib label={comingSoon.label} blur={comingSoon.blur} className="w-full">
                    {corps}
                </ComingSoonLib>
            ) : corps}
        </div>
    );
};

type ScoreCardCorpsProps = Pick<ScoreCardLibProps, "score" | "verdict" | "caption" | "classement"> & { max: number; badges: ScoreCardBadge[] };

/** Jauge, verdict, légende et badges : tout ce qui se floute quand le score est à venir. */
const ScoreCardCorps: React.FC<ScoreCardCorpsProps> = ({ score, max, verdict, caption, classement, badges }) => {
    const part = score == null ? 0 : Math.max(0, Math.min(score / max, 1));
    const couleur = couleurScore(score, max);

    return (
        <div className="flex w-full flex-col items-center gap-3">
            <div className="score-card__jauge relative w-36 h-36" style={{ "--score-couleur": couleur } as React.CSSProperties}>
                <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90" aria-hidden="true">
                    <circle cx="60" cy="60" r={RAYON} fill="none" strokeWidth="10" className="score-card__piste" />
                    <circle
                        cx="60"
                        cy="60"
                        r={RAYON}
                        fill="none"
                        stroke={couleur}
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={CIRCONFERENCE}
                        strokeDashoffset={CIRCONFERENCE * (1 - part)}
                        className="score-card__arc"
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`text-4xl font-extrabold tabular-nums leading-none ${score == null ? "" : "score-chiffre score-chiffre--grand"}`} style={styleChiffreScore(score, max)}>
                        {score ?? "—"}
                    </span>
                    <span className="text-xs text-subtitle-accent mt-1">sur {max}</span>
                </div>
            </div>

            {verdict && <p className="text-lg font-bold">{verdict}</p>}
            {caption && <p className="text-sm text-subtitle-accent">{caption}</p>}
            {classement && (
                <a href={classement.href} className="score-card__classement">
                    {classement.label && <span className="score-card__classement-rang">{classement.label}</span>}
                    <span>Voir le classement</span>
                    <ChevronRight aria-hidden="true" size={14} />
                </a>
            )}

            {badges.length > 0 && (
                <div className="score-card__badges">
                    <h4 className="score-card__badges-titre">Badges</h4>
                    <ul className="score-card__badges-liste" aria-label="Badges obtenus">
                        {badges.map((b) => (
                            <li key={b.label} className="score-card__badge-obtenu" title={b.description}>
                                {b.label}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};
