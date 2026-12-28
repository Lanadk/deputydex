"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { scrutinResultatColor } from "@/app/(ui)/_shared/adapter/scrutin-resultat.adapter";
import { votePositionColor } from "@/app/(ui)/_shared/adapter/vote-position.adapter";
import { useAsyncData } from "@/app/(ui)/_shared/hook/use-async-data";
import { AvatarLib } from "@/app/(ui)/component-library/atoms/badge-avatar/avatar-picture-lib";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { getCanonicalGroupTheme } from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";
import type { AssistantCardDTO } from "@/app/domains/assistant/dto/assistant-answer.dto";
import { assertNever } from "@/app/_shared/utils/assert-never";

type CardOf<K extends AssistantCardDTO["kind"]> = Readonly<{ card: Extract<AssistantCardDTO, { kind: K }> }>;

function CardFrame({ url, color, children }: Readonly<{ url: string | null; color: string; children: ReactNode }>) {
    const style = { "--assistant-card-color": color } as CSSProperties;
    return url
        ? <Link href={url} prefetch={false} className="assistant-card" style={style}>{children}</Link>
        : <div className="assistant-card" style={style}>{children}</div>;
}

function GroupBadge({ code }: Readonly<{ code: string }>) {
    const { badgeBg, badgeText } = getCanonicalGroupTheme(code);
    return <span className="assistant-group" style={{ background: badgeBg, color: badgeText }}>{code}</span>;
}

async function loadPhoto(uid: string): Promise<string | null> {
    const legislatures = await deputesGateway.getDeputeLegislatures(uid);
    return legislatures.length ? (await deputesGateway.getDeputeIdentity(uid, Math.max(...legislatures))).photoUrl : null;
}

function DeputyAnswerCard({ card }: CardOf<"deputes">) {
    // Photo absente ou en échec : les initiales suffisent, la carte reste complète.
    const { data: photo } = useAsyncData(() => loadPhoto(card.id), card.id);
    return (
        <CardFrame url={card.url} color={getCanonicalGroupTheme(card.groupCode).chart}>
            <AvatarLib key={photo} src={photo ?? undefined} name={card.title} alt="" />
            <span className="assistant-card__body">
                <strong>{card.title}</strong>
                {card.groupCode && <span><GroupBadge code={card.groupCode} /></span>}
            </span>
        </CardFrame>
    );
}

function GroupAnswerCard({ card }: CardOf<"groupes">) {
    return (
        <CardFrame url={card.url} color={getCanonicalGroupTheme(card.id).chart}>
            <span className="assistant-card__body">
                <strong>{card.title}</strong>
                <span><GroupBadge code={card.id} /></span>
            </span>
        </CardFrame>
    );
}

function BallotAnswerCard({ card }: CardOf<"scrutins">) {
    const { votes, outcome } = card;
    const positions = [
        { key: "pour", label: "pour", count: votes.for },
        { key: "contre", label: "contre", count: votes.against },
        { key: "abstention", label: votes.abstentions > 1 ? "abstentions" : "abstention", count: votes.abstentions },
    ];
    const color = outcome ? scrutinResultatColor(outcome.startsWith("adopt")) : "var(--lana-accent)";
    return (
        <CardFrame url={card.url} color={color}>
            <span className="assistant-card__body">
                <span className="assistant-card__meta">
                    {["Scrutin", card.date].filter(Boolean).join(" · ")}
                    {outcome && <span className="assistant-colored" style={{ color }}>{outcome}</span>}
                </span>
                <strong className="assistant-card__title">{card.title}</strong>
                <span className="assistant-card__bar" aria-hidden="true">
                    {positions.map(({ key, count }) => <span key={key} style={{ flexGrow: count, background: votePositionColor(key) }} />)}
                </span>
                <span className="assistant-card__votes">
                    {positions.map(({ key, label, count }) => <span key={key} style={{ color: votePositionColor(key) }}>{`${count} ${label}`}</span>)}
                </span>
            </span>
        </CardFrame>
    );
}

function AnswerCard({ card }: Readonly<{ card: AssistantCardDTO }>) {
    switch (card.kind) {
        case "deputes": return <DeputyAnswerCard card={card} />;
        case "groupes": return <GroupAnswerCard card={card} />;
        case "scrutins": return <BallotAnswerCard card={card} />;
        default: return assertNever(card);
    }
}

/** Les députés, groupes et scrutins qu'une réponse met en avant. */
export function AnswerCards({ cards }: Readonly<{ cards: AssistantCardDTO[] }>) {
    if (cards.length === 0) return null;
    return (
        <ul className="assistant-cards" aria-label="Fiches citées">
            {cards.map((card) => <li key={card.id}><AnswerCard card={card} /></li>)}
        </ul>
    );
}
