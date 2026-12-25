import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BaseLayout } from "@/app/(ui)/component-library/template/base-layout/base-layout-lib";
import { ErrorStateLib } from "@/app/(ui)/component-library/molecules/error-state/error-state-lib";
import { DebatConversation } from "@/app/(ui)/components/debats/debat-conversation";
import { PrisesDeParolePanel, type PerimetreParole } from "@/app/(ui)/components/debats/prises-de-parole/prises-de-parole-panel";
import { perimetreSeance } from "@/app/domains/debats/prises-de-parole-perimetre";
import { getPrisesDeParoleUseCase } from "@/app/domains/debats/use-cases/get-prises-de-parole.use-case";
import { buildPageMetadata } from "@/app/_shared/seo/page-metadata";
import { isErr } from "@/app/_shared/result-pattern/result";
import { formatJourLongFr } from "@/app/_shared/utils/date";
import { parseLegislature } from "@/app/domains/legislatures/parse-legislature";
import { getDebatUseCase } from "@/app/domains/debats/use-cases/get-debat.use-case";
import { prismaDebatsRepository } from "@/app/infrastructure/debats/repositories/prisma-debats.repository";

/** La parole dans ce débat, puis dans toute la séance ; rien si elle n'est pas encore calculée. */
async function lirePerimetres(legislature: number, debatId: string): Promise<PerimetreParole[]> {
    const [debat, seance] = await Promise.all([debatId, perimetreSeance(debatId)].map((perimetre) =>
        getPrisesDeParoleUseCase(prismaDebatsRepository, legislature, perimetre)));
    if (!debat || !seance || isErr(debat) || isErr(seance)) return [];
    return [
        { id: "debat", label: "Ce débat", stats: debat.data },
        { id: "seance", label: "Toute la séance", stats: seance.data },
    ];
}

type Props = { params: Promise<{ legislature: string; debatId: string }> };

const lireDebat = cache((legislature: number, debatId: string) => getDebatUseCase(prismaDebatsRepository, legislature, debatId));

async function lire(params: Props["params"]) {
    const { legislature, debatId } = await params;
    const numero = parseLegislature(legislature);
    if (isErr(numero)) notFound();
    return { result: await lireDebat(numero.data, decodeURIComponent(debatId)), numero: numero.data, legislature, debatId };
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
    const { result, numero, debatId } = await lire(params);
    if (isErr(result)) {
        if (result.error === "NOT_FOUND") notFound();
        return <BaseLayout><ErrorStateLib /></BaseLayout>;
    }
    const { titre, jour, paroles } = result.data;
    const perimetres = await lirePerimetres(numero, decodeURIComponent(debatId));

    return (
        <BaseLayout>
            <article className="question-page">
                <DebatConversation
                    titre={titre ?? "Séance, hors ordre du jour"}
                    seance={`Séance du ${formatJourLongFr(jour)}`}
                    paroles={paroles}
                    repartition={perimetres.length > 0 ? <PrisesDeParolePanel perimetres={perimetres} /> : undefined}
                />
            </article>
        </BaseLayout>
    );
}
