import React from "react";
import Image from "next/image";
import { Armchair, ArrowUpRight, BarChart3, CalendarDays, Grid3x3, Landmark, Layers, LucideIcon, UserRound, Vote } from "lucide-react";
import { BentoTileLib } from "@/app/(ui)/component-library/molecules/bento/bento-lib";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { getCanonicalGroupCode, getGroupCardTheme } from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";
import { scrutinResultatColor } from "@/app/(ui)/_shared/adapter/scrutin-resultat.adapter";
import { votePositionColor } from "@/app/(ui)/_shared/adapter/vote-position.adapter";
import { ScrutinListItemDTO } from "@/app/domains/scrutins/dto/scrutin-list.dto";
import { RawStatData } from "@/app/_shared/statistics/raw-stat-data.types";
import { capitalizeFirst } from "@/app/_shared/utils/string";
import { formatJourCourtFr } from "@/app/_shared/utils/date";
import { GroupeHemicycle, plusGrandsGroupes } from "@/app/(ui)/components/home/home-hemicycle.helpers";
import { ChiffreVitrine, ChiffresVitrine, libelleNombreStatistiques } from "@/app/(ui)/components/home/home-vitrine.helpers";
import { STATS_CATALOG } from "@/app/(ui)/_shared/statistics/catalog/stats-catalog";
import {
    arcsAnneau, depuisLeMois, pointsSerie, PresenceAssemblee, presenceAssemblee, traceCourbe, valeursDistribution,
} from "@/app/(ui)/components/home/home-graphiques.helpers";

const couleurGroupe = (code: string) => getGroupCardTheme(getCanonicalGroupCode(code)).chart;

const NOMBRE_STATISTIQUES = STATS_CATALOG.reduce((total, domaine) => total + domaine.stats.length, 0);

/** En attente de chargement : quelques fiches, pastilles, barres et étapes grises à la place. */
const FICHES_EN_ATTENTE = 3;
const PASTILLES_EN_ATTENTE = 8;
const BARRES_EN_ATTENTE = [40, 75, 30, 55, 100, 45, 20, 65];
const ETAPES_EN_ATTENTE = 3;
/** Semaines du calendrier de présence montrées dans sa tuile. */
const SEMAINES_ACTIVITE = 26;
/** Groupes nommés sous la répartition des sièges (les autres restent dans la barre). */
const GROUPES_LEGENDE = 4;
const COURBE = { largeur: 160, hauteur: 56 };

const pourcent = (n: number) => `${Math.round(n * 100)} %`;
const pluriel = (n: number, un: string, plusieurs: string) => (n === 1 ? un : plusieurs);
const cleePosition = (label: string) => label.toLowerCase().replace("-", "_");

/** En-tête commun d'une tuile : icône de la rubrique (celle du menu), son nom, la flèche. */
function Entete({ icon: Icon, rubrique }: { icon: LucideIcon; rubrique: string }) {
    return (
        <span className="home-vitrine__entete">
            <span className="home-vitrine__icone"><Icon size={18} aria-hidden="true" /></span>
            <span className="home-vitrine__rubrique">{rubrique}</span>
            <ArrowUpRight className="home-vitrine__fleche" size={18} aria-hidden="true" />
        </span>
    );
}

/** Le grand chiffre de la tuile, aux couleurs de sa rubrique, et ce qu'il compte. */
function Chiffre({ chiffre, detail }: { chiffre: ChiffreVitrine; detail?: string | null }) {
    return (
        <span className="home-vitrine__chiffre">
            {chiffre.valeur === null
                ? <span className="home-vitrine__valeur home-vitrine__valeur--attente" aria-hidden="true" />
                : <span className="home-vitrine__valeur">{chiffre.valeur.toLocaleString("fr-FR")}</span>}
            <span className="home-vitrine__libelle">{chiffre.libelle}</span>
            {detail && <span className="home-vitrine__detail">{detail}</span>}
        </span>
    );
}

/** Répartition des sièges : une barre aux couleurs des groupes, et les plus grands nommés. */
function Repartition({ parGroupe }: { parGroupe: GroupeHemicycle[] }) {
    const total = parGroupe.reduce((somme, g) => somme + g.sieges, 0);
    return (
        <span className="home-vitrine__repartition">
            <span className="home-vitrine__repartition-barre" aria-hidden="true">
                {parGroupe.map((g) => (
                    <span key={g.code} style={{ flexGrow: g.sieges, background: couleurGroupe(g.code) }} />
                ))}
            </span>
            <span className="home-vitrine__legende">
                {total > 0
                    ? plusGrandsGroupes(parGroupe, GROUPES_LEGENDE).map((g) => (
                        <span key={g.code} className="home-vitrine__legende-item">
                            <span className="home-vitrine__puce" style={{ background: couleurGroupe(g.code) }} aria-hidden="true" />
                            {g.code} <b>{g.sieges}</b>
                        </span>
                    ))
                    : Array.from({ length: GROUPES_LEGENDE }, (_, i) => (
                        <span key={i} className="home-vitrine__legende-item home-vitrine__legende-item--attente" aria-hidden="true" />
                    ))}
            </span>
        </span>
    );
}

/** Éventail de fiches de députés (sans photo), aux couleurs des plus grands groupes. */
function Fiches({ parGroupe }: { parGroupe: GroupeHemicycle[] }) {
    const grands = plusGrandsGroupes(parGroupe, 3);
    const fiches = grands.length > 0 ? grands.map((g) => g.code) : Array.from({ length: FICHES_EN_ATTENTE }, () => null);
    return (
        <span className="home-vitrine__fiches" aria-hidden="true">
            {fiches.map((code, i) => {
                const theme = code ? getGroupCardTheme(getCanonicalGroupCode(code)) : null;
                return (
                    <span
                        key={code ?? i}
                        className="home-vitrine__fiche"
                        style={(theme ? { "--fiche-g1": theme.bg[0], "--fiche-g2": theme.bg[2], "--fiche-texte": theme.text } : {}) as React.CSSProperties}
                    >
                        <UserRound className="home-vitrine__silhouette" strokeWidth={1.5} />
                        <span className="home-vitrine__fiche-ligne" />
                        <span className="home-vitrine__fiche-ligne home-vitrine__fiche-ligne--courte" />
                        {code && <span className="home-vitrine__fiche-code">{code}</span>}
                    </span>
                );
            })}
        </span>
    );
}

/**
 * Les groupes de la gauche vers la droite : logo cerclé à leur couleur, sièges
 * en bulle, sigle en petit dessous (le sigle seul si le groupe n'a pas de logo).
 */
function Pastilles({ parGroupe }: { parGroupe: GroupeHemicycle[] }) {
    return (
        <span className="home-vitrine__pastilles" aria-hidden="true">
            {parGroupe.length > 0
                ? parGroupe.map((g) => {
                    const theme = getGroupCardTheme(getCanonicalGroupCode(g.code));
                    const style = { "--groupe": theme.chart, "--groupe-texte": theme.text } as React.CSSProperties;
                    return (
                        <span key={g.code} className="home-vitrine__pastille" style={style}>
                            <span className="home-vitrine__pastille-logo">
                                {g.logo
                                    ? <Image src={g.logo} alt="" width={36} height={36} />
                                    : <span className="home-vitrine__pastille-sigle">{g.code.split("-")[0]}</span>}
                                <b>{g.sieges}</b>
                            </span>
                            <span className="home-vitrine__pastille-code">{g.code}</span>
                        </span>
                    );
                })
                : Array.from({ length: PASTILLES_EN_ATTENTE }, (_, i) => (
                    <span key={i} className="home-vitrine__pastille">
                        <span className="home-vitrine__pastille-logo home-vitrine__pastille-logo--attente" />
                    </span>
                ))}
        </span>
    );
}

/** Un mini-graphique de la tuile Statistiques : le dessin, son titre et sa valeur clé. */
function MiniGraphique({ titre, valeur, children }: { titre: string; valeur: string | null; children: React.ReactNode }) {
    return (
        <span className="home-vitrine__graphe">
            <span className="home-vitrine__graphe-dessin">{children}</span>
            <span className="home-vitrine__graphe-titre">{titre}</span>
            {valeur && <span className="home-vitrine__graphe-valeur">{valeur}</span>}
        </span>
    );
}

/** Graphique en barres : les sièges de chaque groupe, de la gauche vers la droite. */
function Barres({ parGroupe }: { parGroupe: GroupeHemicycle[] }) {
    const max = Math.max(...parGroupe.map((g) => g.sieges), 1);
    return (
        <span className="home-vitrine__barres" aria-hidden="true">
            {parGroupe.length > 0
                ? parGroupe.map((g, rang) => (
                    <span
                        key={g.code}
                        style={{ height: `${(g.sieges / max) * 100}%`, background: couleurGroupe(g.code), "--rang": rang } as React.CSSProperties}
                    />
                ))
                : BARRES_EN_ATTENTE.map((h, i) => <span key={i} className="home-vitrine__barre-attente" style={{ height: `${h}%` }} />)}
        </span>
    );
}

/** Anneau des positions de vote (pour, contre, abstention, non-votant). */
function Anneau({ positions }: { positions: RawStatData | null }) {
    const arcs = arcsAnneau(valeursDistribution(positions));
    return (
        <svg className="home-vitrine__anneau" viewBox="0 0 42 42" aria-hidden="true" focusable="false">
            <circle className="home-vitrine__anneau-fond" cx="21" cy="21" r="15.9" pathLength={1} />
            {arcs.map((a) => (
                <circle
                    key={a.label}
                    className="home-vitrine__anneau-arc"
                    cx="21" cy="21" r="15.9"
                    pathLength={1}
                    stroke={votePositionColor(cleePosition(a.label))}
                    strokeDasharray={`${a.part} ${1 - a.part}`}
                    strokeDashoffset={-a.debut}
                />
            ))}
        </svg>
    );
}

/** Courbe du taux de participation, mois par mois. */
function Courbe({ points }: { points: { value: number }[] }) {
    const trace = traceCourbe(points.map((p) => p.value), COURBE.largeur, COURBE.hauteur);
    return (
        <svg
            className={`home-vitrine__courbe${trace ? "" : " home-vitrine__courbe--attente"}`}
            viewBox={`-2 -2 ${COURBE.largeur + 4} ${COURBE.hauteur + 4}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
        >
            {trace
                ? <polyline points={trace} pathLength={1} vectorEffect="non-scaling-stroke" />
                : <line x1="0" y1={COURBE.hauteur / 2} x2={COURBE.largeur} y2={COURBE.hauteur / 2} vectorEffect="non-scaling-stroke" />}
        </svg>
    );
}

/** Calendrier : une case par jour, une colonne par semaine. */
function Calendrier({ semaines }: { semaines: PresenceAssemblee["semaines"] }) {
    const colonnes = semaines.length > 0 ? semaines : Array.from({ length: SEMAINES_ACTIVITE }, () => Array.from({ length: 7 }, () => null));
    return (
        <span className={`home-vitrine__calendrier${semaines.length > 0 ? "" : " home-vitrine__calendrier--attente"}`} aria-hidden="true">
            {colonnes.map((semaine, s) => (
                <span key={s} className="home-vitrine__semaine" style={{ "--rang": s } as React.CSSProperties}>
                    {semaine.map((jour, d) => (
                        <span
                            key={d}
                            className={jour ? "home-vitrine__jour" : "home-vitrine__jour home-vitrine__jour--vide"}
                            style={jour ? { background: `var(--activity-calendar-${jour.level})` } : undefined}
                        />
                    ))}
                </span>
            ))}
        </span>
    );
}

/** Frise de la législature : une étape par gouvernement (sans échelle de temps). */
function Frise({ gouvernements }: { gouvernements: number | null }) {
    const n = gouvernements ?? ETAPES_EN_ATTENTE;
    return (
        <span className={`home-vitrine__frise${gouvernements === null ? " home-vitrine__frise--attente" : ""}`} aria-hidden="true">
            {Array.from({ length: n }, (_, i) => (
                <span key={i} style={{ "--etape": n > 1 ? i / (n - 1) : 1 } as React.CSSProperties} />
            ))}
        </span>
    );
}

/** Le dernier vote important : résultat, titre, répartition des voix. */
function DernierVote({ s }: { s: ScrutinListItemDTO | null }) {
    if (!s) {
        return (
            <span className="home-vitrine__vote home-vitrine__vote--attente" aria-hidden="true">
                <span /><span /><span />
            </span>
        );
    }
    const total = Math.max((s.pour ?? 0) + (s.contre ?? 0) + (s.abstentions ?? 0), 1);
    const part = (n: number | null) => `${((n ?? 0) / total) * 100}%`;
    return (
        <span className="home-vitrine__vote">
            <span className="home-vitrine__vote-meta">
                Dernier vote : <span className="home-vitrine__verdict" style={{ color: scrutinResultatColor(s.resultat.isAdopte) }}>
                    {s.resultat.isAdopte ? "adopté" : "rejeté"}
                </span>
                {s.date && <> · {formatJourCourtFr(s.date)}</>}
            </span>
            <span className="home-vitrine__vote-titre">{capitalizeFirst(s.titre ?? s.objet.libelle)}</span>
            <span className="home-vitrine__vote-barre" aria-hidden="true">
                <span style={{ width: part(s.pour), background: "var(--vote-pour)" }} />
                <span style={{ width: part(s.contre), background: "var(--vote-contre)" }} />
                <span style={{ width: part(s.abstentions), background: "var(--vote-abstention)" }} />
            </span>
        </span>
    );
}

type HomeVitrineProps = {
    /** Chiffres de la législature et sièges par groupe (voir `chiffresVitrine`). */
    c: ChiffresVitrine;
    /** Début de la législature (AAAA-MM-JJ) : la courbe de participation part de là. */
    debut: string | null;
    /** Le dernier vote important (null : pas encore chargé ou aucun). */
    dernierVote: ScrutinListItemDTO | null;
    /** Stat « députés présents, jour par jour » de la législature : le calendrier de présence. */
    presence: RawStatData | null;
    positions: RawStatData | null;
    participation: RawStatData | null;
    /** Un bloc en erreur : « Réessayer » sous les tuiles (jamais dans un lien). */
    onRetry: (() => void) | null;
};

/**
 * L'Assemblée en chiffres : une tuile par rubrique du site, chacune avec son
 * chiffre clé et un aperçu dessiné à partir des vraies données (aucune image) :
 * répartition des sièges, fiches, sigles des groupes, trois mini-graphiques,
 * calendrier de présence de l'Assemblée, dernier vote, frise des gouvernements.
 */
export function HomeVitrine({ c, debut, dernierVote, presence, positions, participation, onRetry }: HomeVitrineProps) {
    const votes = valeursDistribution(positions);
    const totalVotes = votes.reduce((somme, v) => somme + v.value, 0);
    const pour = votes.find((v) => v.label === "Pour");
    const mois = depuisLeMois(pointsSerie(participation), debut);
    const dernierMois = mois.at(-1);
    const seances = presenceAssemblee(pointsSerie(presence), SEMAINES_ACTIVITE);
    const grand = plusGrandsGroupes(c.parGroupe, 1)[0];

    return (
        <section id="home-chiffres" className="home-chiffres" aria-labelledby="home-chiffres-titre">
            <header className="home-chiffres__entete">
                <p className="home-chiffres__surtitre">Données ouvertes de l&apos;Assemblée nationale</p>
                <h2 id="home-chiffres-titre" className="home-chiffres__titre">L&apos;Assemblée en chiffres</h2>
                <p className="subtitle home-chiffres__chapo">
                    Chaque chiffre ouvre sa rubrique : l&apos;hémicycle, les fiches des députés, les groupes,
                    les statistiques, la présence en séance et tous les scrutins publics.
                </p>
            </header>

            <nav className="home-vitrine" aria-label="Explorer Députédex">
                <BentoTileLib href="/hemicycle" variant="solid" color="var(--chart-2)" className="home-vitrine__tuile home-vitrine__tuile--large home-vitrine__tuile--hemicycle">
                    <Entete icon={Armchair} rubrique="Hémicycle" />
                    <Chiffre chiffre={c.hemicycle} detail={grand ? `${grand.code}, premier groupe avec ${grand.sieges} sièges` : null} />
                    <Repartition parGroupe={c.parGroupe} />
                </BentoTileLib>

                <BentoTileLib href="/deputydex" variant="solid" color="var(--chart-1)" className="home-vitrine__tuile home-vitrine__tuile--dex">
                    <Entete icon={Grid3x3} rubrique="Députédex" />
                    <Chiffre chiffre={c.deputes} />
                    <Fiches parGroupe={c.parGroupe} />
                </BentoTileLib>

                <BentoTileLib href="/groupes" variant="solid" color="var(--chart-3)" className="home-vitrine__tuile home-vitrine__tuile--groupes">
                    <Entete icon={Layers} rubrique="Groupes" />
                    <Chiffre chiffre={c.groupes} />
                    <Pastilles parGroupe={c.parGroupe} />
                </BentoTileLib>

                <BentoTileLib href="/statistics" variant="solid" color="var(--chart-6)" className="home-vitrine__tuile home-vitrine__tuile--stats">
                    <Entete icon={BarChart3} rubrique="Statistiques" />
                    <span className="home-vitrine__chiffre"><span className="home-vitrine__libelle">{libelleNombreStatistiques(NOMBRE_STATISTIQUES)}</span></span>
                    <span className="home-vitrine__graphes">
                        <MiniGraphique titre="Sièges par groupe" valeur={c.groupes.valeur === null ? null : `${c.groupes.valeur} ${c.groupes.libelle}`}>
                            <Barres parGroupe={c.parGroupe} />
                        </MiniGraphique>
                        <MiniGraphique titre="Positions de vote" valeur={pour && totalVotes > 0 ? `${pourcent(pour.value / totalVotes)} de « pour »` : null}>
                            <Anneau positions={positions} />
                        </MiniGraphique>
                        <MiniGraphique titre="Participation aux scrutins" valeur={dernierMois ? `${dernierMois.value.toLocaleString("fr-FR")} % le dernier mois` : null}>
                            <Courbe points={mois} />
                        </MiniGraphique>
                    </span>
                </BentoTileLib>

                <BentoTileLib href="/statistics" variant="solid" color="var(--chart-7)" className="home-vitrine__tuile home-vitrine__tuile--large home-vitrine__tuile--activite">
                    <Entete icon={CalendarDays} rubrique="Activité" />
                    <Chiffre
                        chiffre={{ valeur: presence ? seances.joursActifs : null, libelle: pluriel(seances.joursActifs, "jour de séance en 6 mois", "jours de séance en 6 mois") }}
                        detail={seances.moyenne === null ? null : `en moyenne ${seances.moyenne.toLocaleString("fr-FR")} députés présents`}
                    />
                    <Calendrier semaines={seances.semaines} />
                </BentoTileLib>

                <BentoTileLib href="/scrutins" variant="solid" color="var(--chart-4)" className="home-vitrine__tuile home-vitrine__tuile--scrutins">
                    <Entete icon={Vote} rubrique="Scrutins" />
                    <Chiffre chiffre={c.scrutins} />
                    <DernierVote s={dernierVote} />
                </BentoTileLib>

                <BentoTileLib href="/legislatures" variant="solid" color="var(--chart-5)" className="home-vitrine__tuile home-vitrine__tuile--legislatures">
                    <Entete icon={Landmark} rubrique="Législatures" />
                    <Chiffre chiffre={c.gouvernements} detail={c.duree} />
                    <Frise gouvernements={c.gouvernements.valeur} />
                </BentoTileLib>
            </nav>

            {onRetry && (
                <ErrorStateLib
                    className="home-vitrine__erreur"
                    message="Une partie des chiffres de l'Assemblée n'a pas pu être chargée."
                    onRetry={onRetry}
                />
            )}
        </section>
    );
}
