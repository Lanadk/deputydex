# Contribuer à deputydex-front

Merci de l'intérêt porté à Députédex ! Ce dépôt est le front/API de
l'écosystème (voir aussi [`deputydex-data`](https://github.com/Lanadk/deputydex-data),
l'ETL qui calcule les données). La page [/contribute](https://deputydex.fr/contribute)
du site donne une vue d'ensemble accessible des deux dépôts ; ce fichier est
la référence technique côté contribution pour celui-ci.

## Comment contribuer

- 🐛 **Bug** (chiffre qui semble faux, comportement inattendu) → ouvrez une
  [issue](https://github.com/Lanadk/deputydex/issues/new) détaillée : URL de
  la page, comportement attendu vs observé, capture d'écran si utile.
- 💡 **Idée / amélioration** → même chose, en précisant le cas d'usage.
- 🔧 **Pull request** → forkez le repo, créez une branche depuis `main`,
  ouvrez la PR. Pas besoin de discuter au préalable pour un fix évident ;
  pour un changement structurant, une issue en amont évite le travail perdu.

## Avant d'ouvrir une PR

- Lisez [`app/00.START-HERE.md`](./app/00.START-HERE.md) — le point d'entrée
  de la documentation : le cadre, la carte des documents de `app/` et le
  workflow de développement.
- Nommez la branche, les commits et la PR selon
  [`app/666.GIT.md`](./app/666.GIT.md), et liez l'issue par `Closes #n`.
- `npm run conformite` et `npm test` doivent passer.
- Respectez la structure existante d'un domaine (`entities/`, `dto/`,
  `mappers/`, `repositories/`, `use-cases/`, `gateways/`) plutôt que d'en
  inventer une nouvelle — voir le domaine `groupes` comme référence.
- Un composant d'UI générique (sans vocabulaire métier) se crée, avec sa
  démo, dans le dépôt [`lana-ui`](https://github.com/Lanadk/lana-ui) ; un
  composant qui porte du métier va dans `app/(ui)/components/<domaine>/`.
  Voir [`app/3.COMPONENT-LIBRARY_client_side.md`](./app/3.COMPONENT-LIBRARY_client_side.md).

## Licence de vos contributions

Ce dépôt est sous licence [GNU AGPL-3.0](./LICENSE) (voir
[`NOTICE.md`](./NOTICE.md) pour le détail du périmètre). En ouvrant une pull
request, vous acceptez que votre contribution soit distribuée sous cette
même licence — comme le veut l'usage standard sur GitHub (« inbound =
outbound »). Il n'y a pas de CLA (Contributor License Agreement) à signer.

## Ce qu'une contribution ne couvre pas

Le nom « Députédex », son logo et son identité visuelle ne sont pas
couverts par la licence de code : un fork de ce dépôt ne donne pas le droit
de les réutiliser pour un autre site ou service. Voir la section
[Propriété intellectuelle](https://deputydex.fr/mentions-legales#propriete-intellectuelle)
des mentions légales.

## Questions

Pour toute question qui ne rentre pas dans une issue GitHub :
[contact@ottmanbecuwe.com](mailto:contact@ottmanbecuwe.com).
