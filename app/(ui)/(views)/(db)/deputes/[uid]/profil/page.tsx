import { notFound } from "next/navigation";
import ProfilPageClient from "@/app/(ui)/(views)/(db)/deputes/[uid]/profil/profil-page-client";
import { getDeputeLegislaturesUseCase } from "@/app/domains/deputes/use-cases/get-depute-legislatures.use-case";
import { prismaDeputeLegislaturesRepository } from "@/app/infrastructure/deputes/repositories/prisma-depute-legislatures.repository";
import { isUnknownEntity } from "@/app/(ui)/_shared/routing/unknown-entity";

/** POC : profil de député (score, axes, badges). Même règle de 404 que la fiche. */
export default async function DeputeProfilPage({
    params,
}: {
    params: Promise<{ uid: string }>;
}) {
    const { uid } = await params;

    const legislatures = await getDeputeLegislaturesUseCase(prismaDeputeLegislaturesRepository, uid);
    if (isUnknownEntity(legislatures)) notFound();

    return <ProfilPageClient uid={uid} />;
}
