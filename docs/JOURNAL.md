# Journal de Mon appli de vie

À lire en premier pour reprendre le travail depuis un autre compte. Écrit le 30/12/2026 d'après l'historique Git et le code. L'appli n'a pas été testée ce jour-là.

## État au 30/12/2026
- Dernier ajout : objectifs avec grands titres, missions, sous-tâches, cours reliés et images, commit `e7fee45` du 28/12/2026.
- Adresse de l'appli : https://qidevelloper-cpu.github.io/MON-APPLI-DE-VIE/
- Ce dépôt contient la version à installer. Il n'a ni test, ni outil de fabrication, ni cahier de charge.

## À compléter avec Daniel
Ces points ne sont pas dans le dépôt. Ne pas les deviner.
- Ce qui reste à faire et ce qu'il veut ensuite.
- Ce qu'il a essayé sur son téléphone et ce qui ne marche pas.
- D'où viennent `sw.js` (numéro de version) et les fichiers groupés `google.js` et `ia-claude.js` : où sont leurs outils et leurs sources ?
- Une version de l'appli existe-t-elle aussi comme artifact Claude ? Le code prévoit les deux.

## Ce qui a été fait (28/12/2026)
| Commit | Ajout |
|---|---|
| `80abbfe` | Appli à installer |
| `ff70cd5` | Connexion Google, mêmes données sur tous les appareils |
| `43ec544`, `0dbe8a1` | Écran Médicaments ajouté, puis **retiré** |
| `20660eb` | Créer des tâches et découper un objectif depuis un vocal |
| `99043c0` à `3167fe7` | Choix de l'IA (Gemini, Claude ou aucune), voix écrite par Gemini, liste de noms |
| `820c1b8` | Journée, matrice, habitudes, bilan du soir, quatre palettes |
| `f6740f0` | Recevoir un projet et ses tâches par un lien |
| `ed873ae` | Tâches en vocal, matrice Simple ou Détails, taille du texte, durée |
| `d16c7b0` | Tâche en photo |
| `cae95dd` | Bouton + : la tâche en premier, supprimer un vocal, tâches terminées par jour |
| `e7fee45` | Objectifs : grands titres, missions, sous-tâches, cours, images |

## Fichiers
| Fichier | Rôle |
|---|---|
| `logique.js` | Règles, sans écran ni sauvegarde |
| `ecrans.js`, `jour.js`, `pages.js`, `terminees.js` | Écrans |
| `app.js` | Actions, saisie, séance, démarrage |
| `plan.js`, `cours.js`, `image.js`, `duree.js`, `ajouter.js` | Objectifs, cours reliés, images, durée, bouton + |
| `voix.js`, `vocal-tache.js`, `photo.js` | Vocaux et photos |
| `stockage.js` | Sauvegarde et fusion entre appareils |
| `installe.js` | Services de la version installée, sans Claude |
| `ia.js`, `ia-claude.js`, `google.js`, `config-google.js` | IA et connexion Google |
| `recevoir.js` | Projet reçu par un lien |
| `sw.js` | Mode sans internet et version |

## Pièges
- Garder les noms des données : `appli-de-vie-1`, `appli-de-vie-sons`, `vie-ia`, `vie-ia-cle`, `vie-voix-gemini`, `appli-de-vie-seance`. Les changer ferait perdre les données de Daniel.
- `VERSION` dans `sw.js` doit changer à chaque mise à jour, sinon les appareils gardent l'ancienne version. Un nouveau fichier s'ajoute aussi à `FICHIERS`.
- L'ordre de chargement des fichiers compte (voir le début de chaque fichier).
- Tout texte saisi passe par `h()` avant l'affichage.
- Les données sont protégées par les règles Firestore, qui ne sont pas dans ce dépôt.

## À chaque travail
Ajouter ici la date, ce qui a changé, les essais, ce qui est en ligne et la prochaine étape, dans le même commit que le code.
