import { getAmendementsUseCase } from "@/app/domains/amendements/use-cases/get-amendements.use-case";
import { AmendementsDeputeDTO, AmendementsDTO, AmendementsGroupeDTO } from "@/app/domains/amendements/dto/amendements.dto";
import {
    adoptionParAuteur,
    issuesAmendements,
    libelleCosignature,
    nomAmendeur,
} from "@/app/domains/amendements/amendements-repartitions";
import { prismaAmendementsRepository } from "@/app/infrastructure/amendements/repositories/prisma-amendements.repository";
import { parLegislature } from "@/app/api/statistics/_handlers/par-legislature";
import { StatHandler } from "@/app/api/statistics/_handlers/stat-handler.types";

const NB_LIGNES = 15;

const amendements = parLegislature<AmendementsDTO>((l) => getAmendementsUseCase(prismaAmendementsRepository, l));

type Mesure = "deposes" | "adoptes" | "tauxAdoption";

const groupes = (lire: (dto: AmendementsDTO) => AmendementsGroupeDTO[], mesure: Mesure) => amendements((dto) => ({
    shape: "distribution",
    items: lire(dto)
        .map((g) => ({ label: g.groupeCode ?? "—", value: g[mesure] }))
        .sort((a, b) => b.value - a.value),
}));

const deputes = (lire: (dto: AmendementsDTO) => AmendementsDeputeDTO[], mesure: Mesure) => amendements((dto) => ({
    shape: "distribution",
    items: [...lire(dto)]
        .sort((a, b) => b[mesure] - a[mesure])
        .slice(0, NB_LIGNES)
        .map((d) => ({ label: nomAmendeur(d), value: d[mesure] })),
}));

export const AMENDEMENTS_STAT_HANDLERS: Record<string, StatHandler> = {
    "amendements-issues": amendements(({ total }) => ({ shape: "distribution", items: total ? issuesAmendements(total) : [] })),
    "amendements-adoption-auteurs": amendements(({ total }) => ({ shape: "distribution", items: total ? adoptionParAuteur(total) : [] })),
    "amendements-groupes": groupes((d) => d.groupes.enSonNom, "deposes"),
    "amendements-groupes-adoption": groupes((d) => d.groupes.enSonNom, "tauxAdoption"),
    "amendements-groupes-rapporteurs": groupes((d) => d.groupes.rapporteurs, "tauxAdoption"),
    "amendements-deputes-plus": deputes((d) => d.deputes.enSonNom, "deposes"),
    "amendements-deputes-adoptes": deputes((d) => d.deputes.enSonNom, "adoptes"),
    "amendements-rapporteurs-adoptes": deputes((d) => d.deputes.rapporteurs, "adoptes"),
    "amendements-dossiers": amendements(({ dossiers }) => ({
        shape: "distribution",
        items: dossiers.slice(0, NB_LIGNES).map((d) => ({ label: d.titre ?? d.dossierUid, value: d.deposes })),
    })),
    "amendements-cosignatures": amendements(({ cosignatures }) => ({
        shape: "distribution",
        items: cosignatures.slice(0, NB_LIGNES).map((c) => ({ label: libelleCosignature(c), value: c.part })),
    })),
};
