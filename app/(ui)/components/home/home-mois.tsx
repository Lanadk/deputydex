import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PHOTO_DEPUTE } from "@/app/(ui)/_shared/image/photo-depute";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { AsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { scrutinResultatColor } from "@/app/(ui)/_shared/adapter/scrutin-resultat.adapter";
import { getCanonicalGroupCode, getGroupCardTheme } from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";
import { DeputesTendancesDTO, DeputeTendanceDTO } from "@/app/domains/deputes/dto/deputes-tendances.dto";
import { ScrutinListPageDTO, ScrutinListItemDTO } from "@/app/domains/scrutins/dto/scrutin-list.dto";
import { ScrutinPlusSerreDTO } from "@/app/domains/scrutins/dto/scrutin-plus-serre.dto";
import { capitalizeFirst } from "@/app/_shared/utils/string";
import { formatJourCourtFr } from "@/app/_shared/utils/date";
import { formatValue } from "@/app/_shared/utils/number";
import {
    periodeCourte,
    phraseEcart,
    uniteAmendements,
    uniteAssidu,
    uniteRebelle,
} from "@/app/(ui)/components/home/home-mois.helpers";

const nombre = (n: number | null) => formatValue(n, { max: 0 });
const titreScrutin = (s: ScrutinListItemDTO) => capitalizeFirst(s.titre ?? s.objet.libelle);
const verdict = (isAdopte: boolean) => (isAdopte ? "Adopté" : "Rejeté");

/** Emplacement en attente des données : lignes grises de la hauteur du contenu. */
const Attente = ({ lignes = 3 }: { lignes?: number }) => (
    <span className="home-une__attente" aria-hidden="true">
        {Array.from({ length: lignes }, (_, i) => <span key={i} />)}
    </span>
);

const Rubrique = ({ children }: { children: React.ReactNode }) => <span className="home-une__rubrique">{children}</span>;

/** Mention du résultat (« Adopté », « Rejeté ») à la couleur du résultat. */
const Verdict = ({ isAdopte }: { isAdopte: boolean }) => (
    <span className="home-une__verdict" style={{ color: scrutinResultatColor(isAdopte) }}>{verdict(isAdopte)}</span>
);

/** Barre pour / contre / abstention, proportionnelle aux voix. */
function BarreVotes({ s }: { s: ScrutinListItemDTO }) {
    const total = Math.max((s.pour ?? 0) + (s.contre ?? 0) + (s.abstentions ?? 0), 1);
    const part = (n: number | null) => `${((n ?? 0) / total) * 100}%`;
    return (
        <span className="home-une__barre" aria-hidden="true">
            <span style={{ width: part(s.pour), background: "var(--vote-pour)" }} />
            <span style={{ width: part(s.contre), background: "var(--vote-contre)" }} />
            <span style={{ width: part(s.abstentions), background: "var(--vote-abstention)" }} />
        </span>
    );
}

/** À la une : le dernier vote important, titre en grand, chapô avec le décompte. */
function ALaUne({ s }: { s: ScrutinListItemDTO }) {
    return (
        <>
            <Rubrique>À la une · Dernier vote important</Rubrique>
            <h3 className="home-une__titre-principal">
                <Link href={`/scrutins/${s.uid}`} className="home-une__lien">{titreScrutin(s)}</Link>
            </h3>
            <p className="home-une__chapo">
                <Verdict isAdopte={s.resultat.isAdopte} />
                {s.date && <> le {formatJourCourtFr(s.date)}</>} : <strong>{nombre(s.pour)}</strong> voix pour,{" "}
                <strong>{nombre(s.contre)}</strong> contre et <strong>{nombre(s.abstentions)}</strong> abstentions.
            </p>
            <BarreVotes s={s} />
            <p className="home-une__meta">
                {s.type.libelle && <span>{capitalizeFirst(s.type.libelle)}</span>}
                {s.titre && <span>{s.objet.libelle}</span>}
            </p>
        </>
    );
}

/** Les votes importants précédents, en brèves. */
function JusteAvant({ items }: { items: ScrutinListItemDTO[] }) {
    return (
        <ul className="home-une__breves">
            {items.map((s) => (
                <li key={s.uid} className="home-une__breve">
                    <span className="home-une__breve-meta">
                        <Verdict isAdopte={s.resultat.isAdopte} />
                        {s.date && <> · {formatJourCourtFr(s.date)}</>}
                    </span>
                    <Link href={`/scrutins/${s.uid}`} className="home-une__lien home-une__breve-titre">{titreScrutin(s)}</Link>
                </li>
            ))}
        </ul>
    );
}

/** Le scrutin le plus serré : le score en très grand, la balance, le titre. */
function PlusSerre({ data }: { data: ScrutinPlusSerreDTO }) {
    const { scrutin: s, ecart } = data;
    if (!s || ecart === null) return <p className="home-une__vide">Aucun scrutin assez suivi sur la période.</p>;
    const pour = s.pour ?? 0;
    const total = Math.max(pour + (s.contre ?? 0), 1);
    return (
        <>
            <span className="home-une__score">
                <span style={{ color: "var(--vote-pour)" }}>{nombre(s.pour)}</span>
                <span className="home-une__score-sep">–</span>
                <span style={{ color: "var(--vote-contre)" }}>{nombre(s.contre)}</span>
            </span>
            <span className="home-une__balance" aria-hidden="true"><span style={{ width: `${(pour / total) * 100}%` }} /></span>
            <span className="home-une__serre-verdict">{phraseEcart(s.resultat.isAdopte, ecart)}</span>
            <Link href={`/scrutins/${s.uid}`} className="home-une__lien home-une__serre-titre">{titreScrutin(s)}</Link>
        </>
    );
}

/** Portrait d'un député en tête d'un classement : photo sur le dégradé de son groupe, chiffre, nom. */
function Portrait({ label, record, unite }: { label: string; record: DeputeTendanceDTO | null; unite: (valeur: number) => string }) {
    if (!record) {
        return (
            <li className="home-une__portrait">
                <Rubrique>{label}</Rubrique>
                <p className="home-une__vide">Pas de données sur la période.</p>
            </li>
        );
    }
    const { depute, valeur } = record;
    const theme = getGroupCardTheme(getCanonicalGroupCode(depute.deputeGroupeCode));
    return (
        <li className="home-une__portrait">
            <span
                className="home-une__photo"
                aria-hidden="true"
                style={{ "--home-une-g1": theme.bg[0], "--home-une-g2": theme.bg[1] } as React.CSSProperties}
            >
                {depute.deputeImage && <Image src={depute.deputeImage} alt="" {...PHOTO_DEPUTE} />}
            </span>
            <span className="home-une__portrait-texte">
                <Rubrique>{label}</Rubrique>
                <Link href={`/deputes/${depute.deputeUID}`} className="home-une__lien home-une__nom">{depute.deputeFullName}</Link>
                <span className="home-une__groupe">{depute.deputeGroupeCode}</span>
                <span className="home-une__record"><strong>{nombre(valeur)}</strong> {unite(valeur)}</span>
            </span>
        </li>
    );
}

type HomeMoisProps = {
    derniers: AsyncData<ScrutinListPageDTO>;
    tendances: AsyncData<DeputesTendancesDTO>;
    plusSerre: AsyncData<ScrutinPlusSerreDTO>;
};

/**
 * L'actu de l'Assemblée, sur les 30 jours qui finissent au dernier scrutin, mise en
 * page comme une une de journal : le dernier vote important à la une, le plus serré
 * et les votes précédents en colonne, puis les députés du mois (assidu, rebelle,
 * amendements). Chaque bloc gère son chargement et son erreur (« Réessayer »).
 */
export function HomeMois({ derniers, tendances, plusSerre }: HomeMoisProps) {
    const periode = tendances.data?.periode ?? plusSerre.data?.periode ?? null;
    const t = tendances.data;
    const [vedette, ...precedents] = derniers.data?.items ?? [];

    return (
        <section id="home-actu" className="home-une" aria-labelledby="home-actu-titre">
            <header className="home-une__entete">
                <span className="home-une__bandeau">
                    <span className="home-une__direct"><span className="home-une__point" aria-hidden="true" /> L&apos;actu de l&apos;Assemblée</span>
                    {periode && (
                        <span className="home-une__periode">
                            {periodeCourte(periode)}
                            {t && t.scrutins > 0 && <> · {nombre(t.scrutins)} scrutins publics</>}
                        </span>
                    )}
                </span>
                <h2 id="home-actu-titre" className="home-une__titre">Ce mois-ci à l&apos;Assemblée</h2>
            </header>

            <div className="home-une__grille">
                <article className="home-une__principal">
                    {derniers.error ? <ErrorStateLib message="Les derniers votes n'ont pas pu être chargés." onRetry={derniers.retry} />
                        : !derniers.data ? <Attente lignes={5} />
                            : vedette ? <ALaUne s={vedette} />
                                : <p className="home-une__vide">Aucun scrutin important pour l&apos;instant.</p>}
                </article>

                <div className="home-une__colonne">
                    <article className="home-une__serre">
                        <Rubrique>Le plus serré du mois</Rubrique>
                        {plusSerre.error ? <ErrorStateLib message="Indisponible pour l'instant." onRetry={plusSerre.retry} />
                            : !plusSerre.data ? <Attente />
                                : <PlusSerre data={plusSerre.data} />}
                    </article>

                    {/* En erreur, la une affiche déjà « Réessayer » pour toute la liste. */}
                    {!derniers.error && (
                        <section className="home-une__avant" aria-label="Juste avant">
                            <Rubrique>Juste avant</Rubrique>
                            {!derniers.data ? <Attente />
                                : precedents.length > 0 ? <JusteAvant items={precedents} />
                                    : <p className="home-une__vide">Pas d&apos;autre vote important récent.</p>}
                        </section>
                    )}
                </div>
            </div>

            <section className="home-une__deputes" aria-labelledby="home-une-deputes">
                <h3 id="home-une-deputes" className="home-une__intertitre">Les députés du mois</h3>
                {tendances.error ? <ErrorStateLib message="Indisponible pour l'instant." onRetry={tendances.retry} />
                    : !t ? <Attente />
                        : (
                            <ul className="home-une__portraits">
                                <Portrait label="Le plus assidu" record={t.assidu} unite={(v) => uniteAssidu(v, t.scrutins)} />
                                <Portrait label="Le rebelle du mois" record={t.rebelle} unite={uniteRebelle} />
                                <Portrait label="Le plus d'amendements" record={t.amendements} unite={uniteAmendements} />
                            </ul>
                        )}
            </section>

            <footer className="home-une__pied">
                <p className="home-une__note">
                    Assiduité : scrutins publics où le député a voté pour, contre ou s&apos;est abstenu — elle ne mesure ni le
                    travail en commission ni les missions hors de l&apos;hémicycle. Rebelle : vote exprimé différent de la
                    position majoritaire de son groupe.
                </p>
                <Link href="/scrutins" className="home-section__more">
                    Tous les scrutins <ArrowRight size={16} aria-hidden="true" />
                </Link>
            </footer>
        </section>
    );
}
