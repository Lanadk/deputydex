import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BaseLayout } from "@/app/(ui)/component-library/template/base-layout/base-layout-lib";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { Conversation } from "@/app/(ui)/components/debats/conversation";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";
import { isErr } from "@/app/_shared/result-pattern/result";
import { formatJourLongFr } from "@/app/_shared/utils/date";
import { parseLegislature } from "@/app/domains/legislatures/parse-legislature";
import { getDebatUseCase } from "@/app/domains/debats/use-cases/get-debat.use-case";
import { prismaDebatsRepository } from "@/app/infrastructure/debats/repositories/prisma-debats.repository";

type Props = { params: Promise<{ legislature: string; debatId: string }> };

const lireDebat = cache((legislature: number, debatId: string) => getDebatUseCase(prismaDebatsRepository, legislature, debatId));

async function lire(params: Props["params"]) {
    const { legislature, debatId } = await params;
    const numero = parseLegislature(legislature);
    if (isErr(numero)) notFound();
    return { result: await lireDebat(numero.data, decodeURIComponent(debatId)), legislature, debatId };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { result, legislature, debatId } = await lire(params);
    if (isErr(result)) return {};
    const { titre, jour } = result.data;
    return buildPageMetadata({
        title: titre ?? "Débat en séance publique",
        description: `Les prises de parole du débat en séance du ${formatJourLongFr(jour)}.`,
        path: `/debats/seance/${legislature}/${debatId}`,
    });
}

export default async function DebatPage({ params }: Props) {
    const { result } = await lire(params);
    if (isErr(result)) {
        if (result.error === "NOT_FOUND") notFound();
        return <BaseLayout><ErrorStateLib /></BaseLayout>;
    }
    const { titre, jour, paroles } = result.data;

    return (
        <BaseLayout>
            <article className="question-page">
                <Link href="/debats/seances" className="debats-retour">
                    <ArrowLeft aria-hidden="true" size={14} /> Débats en séance
                </Link>
                <p className="question-page__type">Séance du {formatJourLongFr(jour)}</p>
                <h1>{titre ?? "Séance, hors ordre du jour"}</h1>
                <p>Les députés sont à gauche en gris, les membres du Gouvernement à droite en bleu.</p>
                <Conversation paroles={paroles} legende={`Séance du ${formatJourLongFr(jour)}`} />
            </article>
        </BaseLayout>
    );
}
