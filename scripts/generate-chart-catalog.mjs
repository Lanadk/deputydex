// Écrit le catalogue des graphiques de la recherche. Jest sait lire les configs
// des pages (alias, JSX, CSS) : le test de fraîcheur fait l'écriture.
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const jest = createRequire(import.meta.url).resolve("jest/bin/jest");
const { status } = spawnSync(process.execPath, [jest, "search/chart-catalog.test"], {
    stdio: "inherit",
    env: { ...process.env, UPDATE_CHART_CATALOG: "1" },
});
process.exit(status ?? 1);
