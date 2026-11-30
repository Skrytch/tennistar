# Tennistar

Une carte de joueur holographique pour iPhone, façon cartes à collectionner :

- on glisse le doigt sur la carte pour la faire briller ;
- on garde le doigt appuyé pour lancer l'animation (photos du joueur préféré, silhouette lumineuse, puis la vraie photo) ;
- un mode admin, réservé aux parents, permet de régler les infos, les niveaux de jeu et d'importer la saison depuis Ten'Up.

Tout tourne dans le navigateur : pas de serveur, pas de compte, pas de base de données. Les réglages sont enregistrés sur le téléphone.

## Contenu du dossier

| Fichier | Rôle |
|---|---|
| `index.html` | La page de l'appli |
| `style.css` | L'apparence (carte, animation, mode admin) |
| `app.js` | Le fonctionnement |
| `tenup.js` | La lecture du palmarès Ten'Up |
| `son.js` | La bande-son de l'animation (synthétisée, sans fichier audio) |
| `config.js` | Les réglages : photos par défaut, joueurs préférés |
| `photos/` | Les photos par défaut |
| `icons/`, `manifest.webmanifest` | L'icône sur l'écran d'accueil |

## 1. Mettre en ligne sur GitHub Pages

1. Connecte-toi sur [github.com](https://github.com) et clique sur **New repository**.
2. Donne-lui un nom (par exemple `carte-tennis`) et laisse-le en **Public** : GitHub Pages gratuit ne fonctionne qu'avec un dépôt public.
3. Sur la page du dépôt vide, clique sur **uploading an existing file**, glisse **le contenu** du dossier (les fichiers et les dossiers `photos` et `icons`, pas le dossier `carte-tennis` lui-même), puis **Commit changes**.
4. Va dans **Settings → Pages**. Dans « Build and deployment », choisis **Deploy from a branch**, branche **main**, dossier **/ (root)**, puis **Save**.
5. Après une à deux minutes, l'appli est en ligne à l'adresse `https://TON-PSEUDO.github.io/carte-tennis/`.

Pour une mise à jour plus tard : refais l'étape 3 avec les fichiers modifiés, GitHub remplace les anciens.

## 2. L'installer sur l'iPhone

1. Ouvre l'adresse dans **Safari**.
2. Touche **Partager** puis **Sur l'écran d'accueil**.

L'icône s'ouvre ensuite en plein écran, comme une appli. Utilise toujours cette icône : sur iPhone, l'appli installée et Safari ne partagent pas leurs données enregistrées.

## 3. Mettre à jour la saison (copier-coller)

Ten'Up n'a pas d'API publique, et une page web n'a pas le droit de lire un autre site. La saison se transmet donc par un copier-coller : tu copies le texte de sa page palmarès, Tennistar le lit. Le texte affiché comme le code source de la page conviennent.

**Depuis un Mac** (même identifiant Apple que l'iPhone, Bluetooth et Wi-Fi activés)
1. Ouvre sa page palmarès Ten'Up et connecte-toi si besoin.
2. **Cmd + A** puis **Cmd + C**.
3. Sur l'iPhone, dans Tennistar : **Mode admin → Importer**, puis touche la bulle **Coller**. Le presse-papiers passe tout seul du Mac à l'iPhone.

**Depuis un PC**
1. Sur sa page palmarès : **Ctrl + A** puis **Ctrl + C**.
2. Colle ce texte dans un mail, une note ou un message que tu t'envoies.
3. Sur l'iPhone, ouvre ce message, sélectionne tout le texte et copie-le, puis **Tennistar → Mode admin → Importer → Coller**.

**Depuis l'iPhone seul** (à tester, selon l'affichage de Ten'Up)
1. Fais une capture d'écran de la liste des matchs.
2. Ouvre-la dans Photos, appuie longuement sur le texte, puis **Tout sélectionner → Copier**.
3. **Tennistar → Mode admin → Importer → Coller**.

Dans tous les cas, l'appli affiche les chiffres trouvés : vérifie-les puis touche **Valider**. Seuls les matchs de la **saison en cours** sont comptés (du 1er septembre au 31 août), et l'appli ne garde que les totaux, pas les noms des adversaires.

Si un message rouge apparaît, il dit ce que l'appli a reçu. Les chiffres restent toujours modifiables à la main dans « Chiffres de la saison ». Pour améliorer la lecture, ouvre « Voir le dernier texte reçu » et sers-toi de ce texte pour ajuster `tenup.js`. Cette lecture est une première version, écrite sans avoir encore vu le texte réel d'une page palmarès.

## 4. Option : raccourci iOS

Pour tout faire depuis l'iPhone en un geste, on peut créer un raccourci dans l'app Raccourcis. Il contient trois actions : « Exécuter JavaScript sur une page web » avec le code `completion(document.body.innerText);`, « Copier dans le presse-papiers » et « Afficher une notification ». Active ensuite « Afficher dans la feuille de partage » (type : Pages web Safari), et dans Réglages → Apps → Raccourcis → Avancé, « Autoriser l'exécution de scripts ». Le raccourci apparaît alors dans Partager, en faisant défiler la liste d'actions sous les icônes d'applis.

## Le booster

Au premier lancement, ton fils découvre sa carte en ouvrant un booster : il fait glisser son doigt le long de la ligne en haut du paquet pour le déchirer, la carte sort face cachée, tremble, puis se retourne avec un éclat à la couleur de son rang. Si le geste est difficile, un bouton « Ouvrir le booster » apparaît au bout de quelques secondes.

Avant de lui donner le téléphone, règle tout dans le mode admin, puis coche « Montrer le booster au prochain lancement » dans la section Booster. Le bouton « Rejouer le booster maintenant » le relance tout de suite, par exemple quand il passe à un nouveau rang.

## Le son

L'animation a sa propre bande-son : un grondement pendant le tremblement, puis un petit thème calé sur l'animation. Le son est toujours actif et suit le volume du téléphone : volume au minimum, pas de son. Le mode silencieux ne le coupe pas.

Sur iPhone, le son n'est autorisé qu'après un premier toucher dans l'appli. Si l'animation est lancée par le tout premier geste, le son démarre dès que le doigt est relâché, au bon moment de l'animation.

Une fois lancée, l'animation se joue en entier (environ 10 secondes), même si l'on relâche le doigt.

## 5. Ajouter un joueur préféré

Dans `config.js`, copie le bloc `alcaraz` et adapte le nom, les deux couleurs, le coup spécial et la liste de photos. Il apparaît ensuite dans la liste « Joueur préféré » du mode admin.

## Photos et confidentialité

- **Tout ce qui est dans le dépôt est public**, y compris le dossier `photos`, même si l'adresse n'est pas connue. La page demande aux moteurs de recherche de ne pas l'indexer, mais ce n'est pas une protection.
- Pour garder les photos privées : garde une copie du dossier `photos` sur ton ordinateur, ne l'envoie pas sur GitHub, puis ajoute les photos depuis le téléphone dans **Mode admin → Photos**. Elles sont alors enregistrées sur le téléphone uniquement.
- La **silhouette** (`fils-silhouette.png`) doit avoir exactement la même taille que la photo, avec un fond transparent autour de l'enfant : c'est ce qui lui permet de se poser pile sur lui à la fin de l'animation. Si tu changes la photo sans fournir de nouvelle silhouette, l'animation utilise une version lumineuse de la photo à la place.
- Les photos d'Alcaraz sont des photos de presse, protégées par des droits. Les utiliser en famille ne pose pas de problème, mais les mettre dans un dépôt public revient à les republier : le plus sûr est de les ajouter depuis le téléphone.
- Le **code parent** empêche seulement d'ouvrir le mode admin par erreur ; ce n'est pas une vraie sécurité.
