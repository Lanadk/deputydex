import { PERIMETRE_LEGISLATURE } from "@/app/domains/debats/prises-de-parole-perimetre";
import { getPrisesDeParoleUseCase } from "@/app/domains/debats/use-cases/get-prises-de-parole.use-case";
import { heuresParCamp, milliersDeMotsParCamp, orateursEnTete, prisesDeParoleParCamp } from "@/app/domains/debats/prises-de-parole-repartitions";
import type { PrisesDeParoleDTO } from "@/app/domains/debats/dto/prises-de-parole.dto";
import { prismaDebatsRepository } from "@/app/infrastructure/debats/repositories/prisma-debats.repository";
import { parLegislature } from "@/app/api/statistics/_handlers/par-legislature";
import { StatHandler } from "@/app/api/statistics/_handlers/stat-handler.types";

const NB_ORATEURS = 15;

const paroles = parLegislature<PrisesDeParoleDTO>((l) => getPrisesDeParoleUseCase(prismaDebatsRepository, l, PERIMETRE_LEGISLATURE));

export const PAROLES_STAT_HANDLERS: Record<string, StatHandler> = {
    "paroles-mots-camps": paroles(({ camps }) => ({ shape: "distribution", items: milliersDeMotsParCamp(camps) })),
    "paroles-prises-camps": paroles(({ camps }) => ({ shape: "distribution", items: prisesDeParoleParCamp(camps) })),
    "paroles-temps-camps": paroles(({ camps }) => ({ shape: "distribution", items: heuresParCamp(camps) })),
    "paroles-orateurs-mots": paroles(({ orateurs }) => ({
        shape: "distribution",
        items: orateursEnTete(orateurs, { valeur: (o) => o.mots, nombre: NB_ORATEURS }),
    })),
    "paroles-orateurs-prises": paroles(({ orateurs }) => ({
        shape: "distribution",
        items: orateursEnTete(orateurs, { valeur: (o) => o.prisesDeParole, nombre: NB_ORATEURS }),
    })),
    "paroles-gouvernement": paroles(({ orateurs }) => ({
        shape: "distribution",
        items: orateursEnTete(orateurs, { valeur: (o) => o.mots, nombre: NB_ORATEURS, gouvernement: true }),
    })),
};
