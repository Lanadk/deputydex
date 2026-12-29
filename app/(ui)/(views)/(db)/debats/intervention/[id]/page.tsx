import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { BaseLayout, ErrorStateLib } from "lana-ui";
import { isErr } from "@/app/_shared/result-pattern/result";
import { getInterventionDebatUseCase } from "@/app/domains/debats/use-cases/get-intervention-debat.use-case";
import { prismaDebatsRepository } from "@/app/infrastructure/debats/repositories/prisma-debats.repository";

export const metadata: Metadata = { robots: { index: false } };

/** Adresse stable d'une intervention : mène au débat où elle a été prononcée. */
export default async function InterventionPage({ params }: Readonly<{ params: Promise<{ id: string }> }>) {
    const { id } = await params;
    const result = await getInterventionDebatUseCase(prismaDebatsRepository, id);
    if (isErr(result)) {
        if (result.error === "NOT_FOUND") notFound();
        return <BaseLayout><ErrorStateLib /></BaseLayout>;
    }
    redirect(`/debats/seance/${result.data.legislature}/${encodeURIComponent(result.data.id)}`);
}
