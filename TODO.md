# À faire

Bugs et petits travaux notés en chemin, pas encore traités.

- [ ] **Scrutins récents d'un député : ordre instable.** `prisma-depute-recent-votes.repository.ts` trie par `date_scrutin` seulement, puis coupe avec `LIMIT`. Quand plusieurs scrutins ont la même date, ceux qui sont gardés et leur ordre changent d'une requête à l'autre (vu sur `/deputes/PA842001`). Piste : départager par `s.numero DESC`, après avoir vérifié que la colonne est numérique.
