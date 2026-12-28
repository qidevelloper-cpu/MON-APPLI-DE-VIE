# Mon appli de vie

Une appli pour tenir plusieurs objectifs chaque jour : agenda, tâches créées en parlant, projets, pages libres, textes de rap et planning des publications.

**Installer : https://qidevelloper-cpu.github.io/MON-APPLI-DE-VIE/**

- **Android ou ordinateur** : ouvre le lien dans Chrome, puis touche « Installer ».
- **iPhone** : ouvre le lien dans Safari, touche Partager, puis « Sur l'écran d'accueil ».

L'appli s'ouvre aussi sans internet. Les données restent sur l'appareil. Avec la connexion Google, elles sont aussi gardées dans un espace Firebase où chaque compte ne voit que les siennes. Elles ne sont jamais dans ce dépôt. Dans les réglages, « Télécharger une copie » permet de les garder ou de les passer sur un autre appareil. Les sons ne font pas partie de la copie.

Polices Figtree et Bricolage Grotesque (SIL OFL 1.1), icônes Lucide (ISC) : voir `licences/`. `google.js` contient le SDK Firebase (Apache 2.0).

Une IA est possible au choix, dans les réglages : Gemini (par Firebase) ou Claude, avec la clé de la personne. Cette clé reste sur son appareil et n'est jamais dans ce dépôt.

`config-google.js` identifie le projet Firebase. Ce n'est pas un mot de passe : ce sont les règles Firestore qui protègent les données.
