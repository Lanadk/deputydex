import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";

import type { ICalculSqlRepository } from "@/app/domains/datasets/repositories/ICalculSqlRepository";

const BASE = "https://raw.githubusercontent.com/Lanadk/deputydex-data/master/src/sql/scripts/";

export const githubCalculSqlRepository: ICalculSqlRepository = {
    async getSql(fichier) {
        // En local, pour relire un SQL pas encore publié : dossier `src/sql/scripts` d'un clone de `deputydex-data`.
        const dossier = process.env.NODE_ENV === "production" ? undefined : process.env.CALCUL_SQL_DIR;
        if (dossier) return readFile(path.join(/*turbopackIgnore: true*/ dossier, fichier), "utf-8");
        const response = await fetch(`${BASE}${fichier}`, { next: { revalidate: 3600 } });
        if (response.status === 404) return null;
        if (!response.ok) throw new Error("Failed to fetch calcul SQL", { cause: response.status });
        return response.text();
    },
};
