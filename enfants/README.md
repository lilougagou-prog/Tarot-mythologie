# Mini Olympe

Application web (PWA) pour enfants dès 6 ans, pour découvrir les dieux et héros de la mythologie grecque en s'amusant. Entièrement indépendante de l'application « Tarot de Delphes » à la racine du dépôt : pas de backend, pas de dépendance. La plupart des icônes (galerie, coloriage par défaut) sont du SVG généré en JavaScript ; certains dieux ont en plus une illustration (coloriage, portrait, attribut) fournie en image.

Pour la tester en local : servir ce dossier avec n'importe quel serveur statique (ex. `npx serve enfants` ou `python3 -m http.server` depuis `enfants/`) et ouvrir `index.html`. Le déploiement se fait comme un site statique classique, à l'adresse `/enfants/`.

## Contenu
32 fiches (les 12 Olympiens + Hadès, Perséphone, Héraclès, Hestia, Circé, Hygie, Hécate, Iris, Médée, Hélios, Éos, Méduse, Hébé, Ilithyie, les Hespérides, Amphitrite, Séléné, Achille, les Trois Grâces et Andromède), chacune avec un nom, un titre, un domaine, un symbole, une description et une « info rigolote », pensées pour un enfant de 6 ans (pas de scène violente ou effrayante). Les 20 premiers ont un portrait et un attribut illustrés (`PORTRAIT_IMAGES`/`ATTRIBUTE_IMAGES`, mémo et attributs). La galerie et les fiches préfèrent les grands portraits de `GALLERY_IMAGES` (`assets/galerie/`, 480 × 640) quand il y en a un.

Les portraits sont toujours recadrés uniquement au ratio 3/4 des cartes (mémo, galerie, fiche), jamais recoupés pour cacher un objet tenu par le personnage : même si l'attribut est parfois visible sur le portrait (ex. Hécate et ses torches), on garde l'illustration complète plutôt qu'un cadrage serré artificiel.

## Mini-jeux
- **Coloriage** — seuls les 17 dieux qui ont une illustration (`COLORING_IMAGES`, PNG dans `assets/coloriage/`) sont proposés, par ordre alphabétique (`coloringGods` dans `game-coloriage.js`) ; Arès, Perséphone et Héraclès apparaîtront dès qu'une illustration sera ajoutée. Le dessin est découpé automatiquement en zones au chargement (`zones.js`) ; la couleur passe sous le trait et les petits trous de contour sont refermés (`COLORING_SEAMS` pour les contours franchement ouverts). Deux modes : « Grandes zones » (toute la robe, la peau ou les cheveux d'un coup, d'après `groupes.js`) et « Détails ». Trois familles de peintures (`peintures.js`) : 18 couleurs, 3 motifs propres à chaque dieu (`GOD_PATTERNS`), 12 dégradés et métaux. Deux effets : « Paillettes » (pour les prochaines zones coloriées, étoiles animées) et « Relief » (pour tout le dessin, sauf les arrière-plans ; brillant sur les objets, mat sur les tissus et cheveux, voir `MATERIALS` ; la peau reste sans ombre, avec joues et lèvres rosées, `visages.js`). Glisser vers le haut ou le bas sur le dessin fait défiler la page sans colorier. Chaque dessin est gardé dans `localStorage` après chaque geste (`storeDrawing`, avec une vignette pour le menu) et retrouvé au retour, jusqu'à « Tout effacer ». Dessin et peintures tiennent dans un seul écran ; flèche (annuler, geste par geste) et 💾 dans la barre du haut, « Tout effacer » en rouge sous l'écran (annulable). « Enregistrer » : partage natif sur mobile, téléchargement sinon. Zoom à deux doigts (×5), le doigt déplace alors le dessin. Pour les déesses (`MAKEUP_GODS` dans `visages.js`), onglet 💄 : fard à paupières et lèvres, quatre teintes chacun (`MAKEUP_CHOICES`), avec zoom automatique sur le visage. Quatrième onglet « Tampons » (`tampons.js`) : autocollants à poser, déplacer ou enlever, symboles du dieu d'abord. « Ma galerie » (`oeuvres.js`, route `#/mes-dessins`) : 🖼️ range une copie du dessin dans IndexedDB, autant de versions qu'on veut par dieu.
- **Objets cachés** — vraie chasse aux symboles façon « cherche et trouve » : une grande scène illustrée (`assets/objets/`) et une liste de symboles à repérer, présentée sous forme de vignettes cliquables (pas seulement du texte, pour les enfants qui ne savent pas encore lire). Chaque vignette est un recadrage exact de la scène elle-même autour du symbole (`drawHuntThumb` dans `game-objets.js`, dessiné sur un `<canvas>` une fois l'image chargée) — jamais une icône générique, donc toujours reconnaissable. Il faut d'abord choisir un symbole dans la liste, puis cliquer sur son emplacement dans la scène : cliquer au hasard sans avoir choisi, ou cliquer au bon endroit pour un autre symbole que celui choisi, ne valide rien (juste un halo rouge bref). Les coordonnées de chaque symbole (`HIDDEN_SCENES` dans `game-objets.js`) sont en pourcentage de l'image, repérées à l'œil sur la scène. Pour ajouter une scène : déposer l'image, puis noter les coordonnées de chaque symbole (une grille de repérage aide beaucoup, voir l'historique du projet). Limité à des symboles réellement issus de la mythologie grecque (pas d'œil protecteur/nazar, qui n'en fait pas partie). Quand tous les objets sont trouvés, la vraie légende de la scène s'affiche (`myth`).
- **Labyrinthe** — labyrinthe généré aléatoirement (3 niveaux de difficulté), à parcourir au clavier, à la souris ou au D-pad tactile pour retrouver un dieu, avec Astérion (le Minotaure — mascotte volontairement mignonne et souriante, pas du tout effrayante) comme personnage guidé.
- **Mémo** — retrouver les deux cartes identiques (portrait illustré, `PORTRAIT_IMAGES` dans `data.js`), en 6 ou 8 paires, sans texte sur les cartes.
- **Retrouve les attributs** — associer chaque carte-attribut (`ATTRIBUTE_IMAGES`, sans aucun nom dessus) au bon dieu, montré en gros plan (`assets/visages/`, liste `ATTR_FACES`) pour ne pas montrer l'attribut. Manches de 6 dieux, trois niveaux : facile, moyen (3 intrus), difficile (3 intrus, sans les noms). Indice après deux erreurs, note sur 3 étoiles.

La galerie des dieux et les fiches détaillées utilisent aussi les portraits (`PORTRAIT_IMAGES`) quand ils existent, sinon l'emblème SVG.

La progression (dieux découverts, coloriages terminés, parties jouées) est enregistrée dans `localStorage`, sur l'appareil de l'enfant.

## Tablettes
La fin de `styles.css` adapte tous les écrans à l'iPad, en portrait et en paysage (en paysage, coloriage, objets cachés, labyrinthe et attributs passent sur deux colonnes). `icon-180.png` est l'icône de l'écran d'accueil sur iPhone et iPad.

## Structure
- `index.html` — structure de la page, chargement des polices (Baloo 2) et des scripts
- `styles.css` — tous les styles
- `data.js` — fiches des 21 dieux/héros (`GODS`), `PORTRAIT_IMAGES`/`ATTRIBUTE_IMAGES` (les 21), `shuffleArray`/`randomGods`
- `icons.js` — bibliothèque de symboles vectoriels dessinés en JS (`SYMBOLS`), rendu en badge plat ou en régions coloriables, + gabarit de page de coloriage (`buildColoringPage`)
- `progress.js` — progression (`localStorage`) et animation de confettis
- `app.js` — routeur (hash-based), écran d'accueil, galerie des dieux, fiche détaillée
- `zones.js` — découpage d'un dessin au trait en zones à colorier
- `groupes.js` — grandes zones de chaque illustration, morceaux découpés à la main (`COLORING_CUTS` : yeux, bords de visage) et traits ajoutés (`COLORING_CURVES`) (sans entrée ici, un nouveau dessin se colorie zone par zone)
- `visages.js` — position des joues et des lèvres de chaque illustration
- `famille.js` — arbre de famille (`#/famille/<id>`), déduit de `FAMILY_PARENTS` et `FAMILY_COUPLES`
- `vivant.js` — portraits animés de la galerie et des fiches (zoom, éclats, lueurs, formes), réglés dieu par dieu dans `LIVING`
- `tampons.js` — tampons du coloriage (liste, couleurs, dessin des autocollants)
- `oeuvres.js` — « Ma galerie » : stockage et écrans
- `peintures.js` — couleurs, motifs, dégradés, paillettes et relief du coloriage
- `game-coloriage.js`, `game-objets.js`, `game-labyrinthe.js`, `game-memo.js`, `game-attributs.js` — un fichier par mini-jeu
- `manifest.json` + `icon.svg` + `service-worker.js` — installation en PWA et cache offline (scope limité à `enfants/`, indépendant du service worker de l'app racine)

## Ajouter un dieu ou un héros
1. Ajouter une entrée dans `GODS` (`data.js`) avec un `id` unique et un `symbol` (identifiant de symbole).
2. Ajouter le symbole correspondant dans `SYMBOLS` (`icons.js`) : une ou plusieurs « parties » (`parts`), chacune devenant une région coloriable indépendante.

Tout le reste (galerie, coloriage, objets cachés, labyrinthe, mémo) s'adapte automatiquement à la liste `GODS`.
