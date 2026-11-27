import React from "react";
import { DeputeRecentVoteDTO } from "@/app/domains/deputes/dto/depute-recent-vote.dto";
import { DeputeDossierContributionDTO } from "@/app/domains/deputes/dto/depute-dossier-contribution.dto";
import { votePositionColor } from "@/app/(ui)/_shared/adapter/vote-position.adapter";

const POSITION_LABELS: Record<string, string> = {
    pour: 'Pour',
    contre: 'Contre',
    abstention: 'Abstention',
    non_votant: 'Non-votant',
    absent: 'Absent',
};

const formatDate = (iso: string | null) =>
    iso ? new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

/** Derniers votes, en cartes : position en pastille, vote rebelle signalé. */
export function ProfilRecentVotes({ votes }: { votes: DeputeRecentVoteDTO[] }) {
    if (votes.length === 0) return <p className="profil-empty">Aucun vote récent.</p>;

    return (
        <ul className="profil-list">
            {votes.map((v) => (
                <li key={v.scrutinUid}>
                    <a
                        href={`/scrutins/${v.scrutinUid}`}
                        className="profil-card"
                        style={{ '--card-accent': votePositionColor(v.position) ?? 'var(--border-main)' } as React.CSSProperties}
                    >
                        <span className="profil-card__main">
                            <span className="profil-card__title">{v.titre ?? v.scrutinUid}</span>
                            <span className="profil-card__tags">
                                <span className="profil-tag">{formatDate(v.date)}</span>
                                {v.groupePosition && (
                                    <span className="profil-tag">Groupe : {POSITION_LABELS[v.groupePosition] ?? v.groupePosition}</span>
                                )}
                                {v.isRebel && <span className="profil-tag profil-tag--rebel">Frondeur</span>}
                            </span>
                        </span>
                        <span className="profil-card__pill">{POSITION_LABELS[v.position] ?? v.position}</span>
                    </a>
                </li>
            ))}
        </ul>
    );
}

/** Dossiers mis en avant (déjà triés), avec rôle et amendements. */
export function ProfilDossiers({ contributions }: { contributions: DeputeDossierContributionDTO[] }) {
    if (contributions.length === 0) return <p className="profil-empty">Aucune contribution à un dossier.</p>;

    return (
        <ul className="profil-list">
            {contributions.map((c) => (
                <li key={c.dossierUid}>
                    <a href={c.lienAN} target="_blank" rel="noopener noreferrer" className="profil-card">
                        <span className="profil-card__main">
                            <span className="profil-card__title">{c.titre}</span>
                            <span className="profil-card__tags">
                                {c.rapporteurs.map((r, i) => (
                                    <span key={i} className="profil-tag profil-tag--gold">
                                        {r.type ?? 'Rapporteur'} · {r.etape}
                                    </span>
                                ))}
                                {c.isAuteurTexte && <span className="profil-tag profil-tag--gold">Auteur du texte</span>}
                                {c.isCosignataireTexte && <span className="profil-tag">Cosignataire</span>}
                                {c.nbDeposes > 0 && (
                                    <span className="profil-tag">{c.nbDeposes} amendements · {c.nbAdoptes} adoptés</span>
                                )}
                            </span>
                        </span>
                    </a>
                </li>
            ))}
        </ul>
    );
}
