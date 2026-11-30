# Ma carte tennis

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

## 3. Créer le raccourci « Carte tennis » (une seule fois)

Ten'Up n'a pas d'API publique et refuse que des programmes lisent ses pages de profil. Le raccourci lit donc la page **que tu as toi-même ouverte** dans Safari, et copie son texte pour l'appli.

1. **Réglages → Apps → Raccourcis → Avancé** (ou **Réglages → Raccourcis → Avancé** sur les versions plus anciennes d'iOS) : active **Autoriser l'exécution de scripts**.
2. Ouvre l'app **Raccourcis**, touche **+** et nomme le raccourci **Carte tennis**.
3. Ajoute l'action **Exécuter JavaScript sur une page web** (en anglais : *Run JavaScript on Web Page*) et remplace le code proposé par :

   ```js
   completion(document.body.innerText);
   ```

4. Ajoute l'action **Copier dans le presse-papiers** (*Copy to Clipboard*) (elle reçoit le résultat de l'action précédente).
5. Ajoute l'action **Afficher une notification** (*Show Notification*) avec le texte : `Palmarès copié ! Ouvre Ma carte → Mode admin → Importer.`
6. Ouvre les réglages du raccourci (icône ⓘ) : active **Afficher dans la feuille de partage** et ne garde que le type **Pages web Safari**.

## 4. Mettre à jour la saison

1. Dans l'appli, ouvre le **mode admin** (cadenas en haut à droite), colle une fois pour toutes le **lien du profil** Ten'Up (celui qui finit par `/palmares`), puis touche **Ouvrir son profil**.
   Si la page s'ouvre dans une petite fenêtre intégrée, touche l'icône Safari pour l'ouvrir dans Safari. Connecte-toi à Ten'Up si besoin.
2. Sur la page palmarès : **Partager → Carte tennis**.
3. Reviens dans l'appli : **Mode admin → Importer**. Vérifie les chiffres proposés puis **Valider**.

Seuls les matchs de la **saison en cours** sont comptés : la saison FFT va du 1er septembre au 31 août. L'appli ne garde que les totaux (classement, matchs, victoires, tournois), pas les noms des adversaires.

**Si un chiffre est faux** : corrige-le à la main dans « Chiffres de la saison ». Pour corriger la lecture elle-même, ouvre « Voir le dernier texte reçu », copie ce texte et sers-t'en pour ajuster `tenup.js`. Cette lecture est une première version, écrite sans avoir encore vu le texte réel d'une page palmarès.

## 5. Ajouter un joueur préféré

Dans `config.js`, copie le bloc `alcaraz` et adapte le nom, les deux couleurs, le coup spécial et la liste de photos. Il apparaît ensuite dans la liste « Joueur préféré » du mode admin.

## Photos et confidentialité

- **Tout ce qui est dans le dépôt est public**, y compris le dossier `photos`, même si l'adresse n'est pas connue. La page demande aux moteurs de recherche de ne pas l'indexer, mais ce n'est pas une protection.
- Pour garder les photos privées : garde une copie du dossier `photos` sur ton ordinateur, ne l'envoie pas sur GitHub, puis ajoute les photos depuis le téléphone dans **Mode admin → Photos**. Elles sont alors enregistrées sur le téléphone uniquement.
- La **silhouette** (`fils-silhouette.png`) doit avoir exactement la même taille que la photo, avec un fond transparent autour de l'enfant : c'est ce qui lui permet de se poser pile sur lui à la fin de l'animation. Si tu changes la photo sans fournir de nouvelle silhouette, l'animation utilise une version lumineuse de la photo à la place.
- Les photos d'Alcaraz sont des photos de presse, protégées par des droits. Les utiliser en famille ne pose pas de problème, mais les mettre dans un dépôt public revient à les republier : le plus sûr est de les ajouter depuis le téléphone.
- Le **code parent** empêche seulement d'ouvrir le mode admin par erreur ; ce n'est pas une vraie sécurité.
