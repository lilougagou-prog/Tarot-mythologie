// ============================================================================
// Mini Olympe — données des dieux et héros de la mythologie grecque
// Contenu écrit pour des enfants à partir de 6 ans : phrases courtes,
// aucune scène violente ou effrayante, une "info rigolote" par personnage.
// ============================================================================

const GODS = [
  {
    id: "zeus",
    name: "Zeus",
    title: "Le roi des dieux",
    domain: "Le ciel et la foudre",
    symbol: "foudre",
    symbolName: "La foudre",
    color: "#3b5bdb",
    accent: "#ffd43b",
    description:
      "Zeus est le chef de tous les dieux du mont Olympe. Il lance des éclairs depuis le ciel et veille sur les dieux comme sur les humains.",
    funFact:
      "Bébé, Zeus a été caché sur l'île de Crète par sa maman Rhéa, pour le protéger et le laisser grandir tranquillement !",
  },
  {
    id: "hera",
    name: "Héra",
    title: "La reine des dieux",
    domain: "Le mariage et la famille",
    symbol: "diademe",
    symbolName: "Le diadème",
    color: "#9c36b5",
    accent: "#ffd8a8",
    description:
      "Héra est la reine de l'Olympe et l'épouse de Zeus. Elle protège les mariages et les familles.",
    funFact:
      "L'animal préféré d'Héra est le paon. On raconte que les taches sur ses plumes ressemblent à des centaines d'yeux, en son honneur !",
  },
  {
    id: "poseidon",
    name: "Poséidon",
    title: "Le dieu de la mer",
    domain: "La mer et les océans",
    symbol: "trident",
    symbolName: "Le trident",
    color: "#0c8599",
    accent: "#99e9f2",
    description:
      "Poséidon est le frère de Zeus. Avec son trident, il peut soulever d'immenses vagues ou calmer la mer.",
    funFact:
      "Poséidon adore les chevaux : on raconte que c'est lui qui aurait créé le tout premier cheval !",
  },
  {
    id: "demeter",
    name: "Déméter",
    title: "La déesse des moissons",
    domain: "La nature et les récoltes",
    symbol: "epi",
    symbolName: "L'épi de blé",
    color: "#66a80f",
    accent: "#ffe066",
    description:
      "Déméter veille sur les champs, les fruits et les moissons. Grâce à elle, la terre donne de belles récoltes.",
    funFact:
      "Quand sa fille Perséphone lui manque trop, Déméter est si triste que les plantes arrêtent de pousser : c'est l'hiver !",
  },
  {
    id: "athena",
    name: "Athéna",
    title: "La déesse de la sagesse",
    domain: "La sagesse et les bonnes idées",
    symbol: "chouette",
    symbolName: "La chouette",
    color: "#5c5f66",
    accent: "#e9ecef",
    description:
      "Athéna est très intelligente et pleine de bonnes idées. Elle aide les héros à trouver des solutions astucieuses.",
    funFact:
      "Athéna n'a pas eu d'enfance : elle serait sortie tout habillée et casquée directement de la tête de son père Zeus !",
  },
  {
    id: "apollon",
    name: "Apollon",
    title: "Le dieu de la musique",
    domain: "Le soleil, la musique et la poésie",
    symbol: "lyre",
    symbolName: "La lyre",
    color: "#f59f00",
    accent: "#fff3bf",
    description:
      "Apollon adore jouer de la lyre, un instrument à cordes, pour charmer tous les dieux de l'Olympe.",
    funFact:
      "Apollon est le frère jumeau d'Artémis. À eux deux, ils forment une équipe redoutable !",
  },
  {
    id: "artemis",
    name: "Artémis",
    title: "La déesse de la chasse",
    domain: "La forêt, la lune et les animaux",
    symbol: "arc",
    symbolName: "L'arc et la flèche",
    color: "#12b886",
    accent: "#d3f9d8",
    description:
      "Artémis parcourt les forêts avec son arc. Elle protège les animaux sauvages et veille sur les enfants.",
    funFact:
      "Artémis est née juste avant son frère jumeau Apollon, et elle aurait aidé sa maman à le mettre au monde !",
  },
  {
    id: "ares",
    name: "Arès",
    title: "Le dieu de la guerre",
    domain: "Le courage au combat",
    symbol: "casque",
    symbolName: "Le casque",
    color: "#e03131",
    accent: "#ffc9c9",
    description:
      "Arès porte toujours son casque et aime foncer dans la bataille. Il représente le courage, mais aussi la bagarre.",
    funFact:
      "Arès n'est pas très apprécié sur l'Olympe : même son papa Zeus trouve qu'il aime un peu trop se disputer !",
  },
  {
    id: "aphrodite",
    name: "Aphrodite",
    title: "La déesse de l'amour",
    domain: "L'amour et la beauté",
    symbol: "coquillage",
    symbolName: "Le coquillage",
    color: "#e64980",
    accent: "#ffdeeb",
    description:
      "Aphrodite est la déesse de l'amour et de la beauté. On raconte qu'elle serait née de l'écume des vagues.",
    funFact:
      "Selon la légende, Aphrodite serait arrivée sur le rivage debout dans un immense coquillage !",
  },
  {
    id: "hephaistos",
    name: "Héphaïstos",
    title: "Le dieu forgeron",
    domain: "Le feu et la fabrication d'objets",
    symbol: "marteau",
    symbolName: "Le marteau et l'enclume",
    color: "#e8590c",
    accent: "#ffd8a8",
    description:
      "Héphaïstos travaille dans une forge magique. Avec son marteau, il fabrique des armures et des bijoux extraordinaires pour les dieux.",
    funFact:
      "Héphaïstos est le meilleur bricoleur de l'Olympe : il aurait même fabriqué des servantes en or qui l'aidaient dans son atelier !",
  },
  {
    id: "hestia",
    name: "Hestia",
    title: "La déesse du foyer",
    domain: "Le feu de la maison et l'accueil",
    symbol: "flamme",
    symbolName: "La flamme sacrée",
    color: "#bf6900",
    accent: "#ffe8cc",
    description:
      "Hestia veille sur le feu qui brûle dans chaque maison et chaque temple. Grâce à elle, les familles se retrouvent au chaud autour du foyer.",
    funFact:
      "Hestia a choisi de rester tranquille et de ne jamais se disputer avec les autres dieux : c'est la plus calme et la plus discrète de tout l'Olympe !",
  },
  {
    id: "hermes",
    name: "Hermès",
    title: "Le messager des dieux",
    domain: "Les voyages et les messages",
    symbol: "sandale",
    symbolName: "Les sandales ailées",
    color: "#1c7ed6",
    accent: "#a5d8ff",
    description:
      "Grâce à ses sandales ailées, Hermès vole à toute vitesse pour porter les messages de Zeus partout sur Terre.",
    funFact:
      "Le jour même de sa naissance, bébé Hermès aurait déjà inventé la lyre en utilisant une carapace de tortue !",
  },
  {
    id: "dionysos",
    name: "Dionysos",
    title: "Le dieu de la fête",
    domain: "La vigne et les grandes fêtes",
    symbol: "raisin",
    symbolName: "La grappe de raisin",
    color: "#ae3ec9",
    accent: "#eebefa",
    description:
      "Dionysos aime la musique, la danse et les grandes fêtes. C'est lui qui aurait appris aux hommes à cultiver la vigne.",
    funFact:
      "Partout où va Dionysos, on raconte qu'une joyeuse procession de danseurs et de musiciens le suit !",
  },
  {
    id: "hades",
    name: "Hadès",
    title: "Le dieu des Enfers",
    domain: "Le monde souterrain",
    symbol: "cle",
    symbolName: "La clé des Enfers",
    color: "#343a40",
    accent: "#b197fc",
    description:
      "Hadès est le frère de Zeus. Il règne calmement sur le monde souterrain et garde la clé de son royaume.",
    funFact:
      "Hadès possèderait un casque magique qui le rend complètement invisible !",
  },
  {
    id: "persephone",
    name: "Perséphone",
    title: "La déesse du printemps",
    domain: "Le printemps et les fleurs",
    symbol: "grenade",
    symbolName: "La grenade",
    color: "#f06595",
    accent: "#b2f2bb",
    description:
      "Perséphone est la fille de Déméter. Quand elle revient sur Terre chaque année, les fleurs se mettent à pousser.",
    funFact:
      "Perséphone partage son année en deux : une partie sur Terre au printemps, une partie aux Enfers. C'est pour cela qu'il y a les saisons !",
  },
  {
    id: "heracles",
    name: "Héraclès",
    title: "Le héros le plus fort",
    domain: "La force et le courage",
    symbol: "massue",
    symbolName: "La massue",
    color: "#a15c2a",
    accent: "#ffe8cc",
    description:
      "Héraclès est le héros le plus fort de toute la Grèce. Il a réalisé douze travaux extraordinaires pour prouver sa valeur.",
    funFact:
      "On raconte que bébé Héraclès était déjà si fort qu'il aurait attrapé deux serpents dans son berceau sans avoir peur !",
  },
  {
    id: "pan",
    name: "Pan",
    title: "Le dieu des bergers",
    domain: "Les forêts et la nature",
    symbol: "flute",
    symbolName: "La flûte de Pan",
    color: "#2f9e44",
    accent: "#d8f5a2",
    description:
      "Pan vit dans les forêts avec les bergers et les animaux. Il joue d'un instrument à plusieurs tubes appelé flûte de Pan.",
    funFact:
      "Quand Pan poussait un grand cri surprise dans la forêt, tout le monde s'enfuyait terrorisé... c'est de son nom que vient le mot « panique » !",
  },
  {
    id: "circe",
    name: "Circé",
    title: "La magicienne de l'île",
    domain: "La magie et les potions",
    symbol: "chaudron",
    symbolName: "Le chaudron magique",
    color: "#7048e8",
    accent: "#d0bfff",
    description:
      "Circé vit seule sur une île entourée d'animaux qu'elle a apprivoisés. Dans son jardin, elle cueille des plantes pour préparer des potions extraordinaires.",
    funFact:
      "On raconte que Circé connaît une potion magique capable de transformer quelqu'un en animal, un peu comme dans un conte de fées !",
  },
  {
    id: "hygie",
    name: "Hygie",
    title: "La déesse de la santé",
    domain: "La santé et la propreté",
    symbol: "coupe",
    symbolName: "La coupe et le serpent",
    color: "#0ca678",
    accent: "#96f2d7",
    description:
      "Hygie est la fille du dieu de la médecine Asclépios. Elle veille à ce que tout le monde reste en bonne santé, bien propre et plein d'énergie.",
    funFact:
      "Le mot « hygiène », qui veut dire se laver et rester propre, vient directement du nom d'Hygie !",
  },
  {
    id: "hecate",
    name: "Hécate",
    title: "La déesse de la magie et de la nuit",
    domain: "La magie et les carrefours",
    symbol: "flambeau",
    symbolName: "Le flambeau",
    color: "#5f3dc4",
    accent: "#b2a4ff",
    description:
      "Hécate porte toujours une torche allumée pour éclairer la nuit. Elle aide les voyageurs à retrouver leur chemin aux croisées des chemins.",
    funFact:
      "On dit qu'Hécate a trois visages qui regardent dans trois directions à la fois, pour ne jamais rien manquer autour d'elle !",
  },
  {
    id: "iris",
    name: "Iris",
    title: "La messagère de l'arc-en-ciel",
    domain: "L'arc-en-ciel et les messages",
    symbol: "arcenciel",
    symbolName: "L'arc-en-ciel",
    color: "#15aabf",
    accent: "#99e9f2",
    description:
      "Iris est la messagère des dieux. Pour porter ses messages d'un bout à l'autre du ciel le plus vite possible, elle emprunte le chemin de l'arc-en-ciel.",
    funFact:
      "Chaque fois qu'un arc-en-ciel apparaît dans le ciel après la pluie, c'est peut-être Iris qui vient de passer !",
  },
  {
    id: "medee",
    name: "Médée",
    title: "La magicienne de Colchide",
    domain: "Les potions et les sortilèges",
    symbol: "chaudron",
    symbolName: "Le chaudron",
    color: "#862e9c",
    accent: "#e5dbff",
    description:
      "Médée est une princesse et une grande magicienne, la nièce de Circé. Grâce à ses potions, elle a aidé Jason et les Argonautes à rapporter la Toison d'or.",
    funFact:
      "Son grand-père est Hélios, le dieu du Soleil ! Il lui a offert un char tiré par des dragons volants.",
  },
  {
    id: "helios",
    name: "Hélios",
    title: "Le dieu du Soleil",
    domain: "La lumière du jour",
    symbol: "soleil",
    symbolName: "Le Soleil",
    color: "#e67700",
    accent: "#ffec99",
    description:
      "Chaque matin, Hélios traverse le ciel sur son char tiré par quatre chevaux de feu. C'est lui qui apporte la lumière du jour.",
    funFact:
      "Le soir, il rentre chez lui en dormant dans une immense coupe d'or qui flotte sur l'océan !",
  },
  {
    id: "eos",
    name: "Éos",
    title: "La déesse de l'aurore",
    domain: "Le lever du jour",
    symbol: "aurore",
    symbolName: "L'aurore",
    color: "#f76707",
    accent: "#ffd8c2",
    description:
      "Éos est la sœur d'Hélios. Tous les matins, elle se lève avant lui et colorie le ciel en rose et en orange pour annoncer le jour.",
    funFact:
      "L'insecte dans sa main est une cigale : c'est Tithon, son amoureux. La légende raconte qu'il a été changé en cigale et qu'il chante encore !",
  },
  {
    id: "meduse",
    name: "Méduse",
    title: "La Gorgone aux serpents",
    domain: "Le regard qui change en pierre",
    symbol: "serpent",
    symbolName: "Le serpent",
    color: "#5c940d",
    accent: "#d8f5a2",
    description:
      "Méduse a des serpents à la place des cheveux ! Celui qui croise son regard est aussitôt changé en statue de pierre.",
    funFact:
      "Pégase, le magnifique cheval ailé, est l'enfant de Méduse et de Poséidon !",
  },
  {
    id: "hebe",
    name: "Hébé",
    title: "La déesse de la jeunesse",
    domain: "La jeunesse",
    symbol: "coupe",
    symbolName: "La coupe de nectar",
    color: "#d6336c",
    accent: "#ffdeeb",
    description:
      "Hébé est la fille de Zeus et d'Héra. Aux banquets de l'Olympe, elle verse aux dieux le nectar, une boisson magique.",
    funFact:
      "Quand Héraclès est devenu un dieu, c'est Hébé qu'il a épousée !",
  },
  {
    id: "ilithyie",
    name: "Ilithyie",
    title: "La déesse des naissances",
    domain: "Les mamans et les bébés",
    symbol: "flambeau",
    symbolName: "Le flambeau",
    color: "#2b8a3e",
    accent: "#d3f9d8",
    description:
      "Ilithyie est la fille de Zeus et d'Héra. Elle veille sur les mamans quand un bébé va naître, et elle guide les nouveau-nés vers la lumière.",
    funFact:
      "Pour la naissance d'Apollon, tout le monde l'a attendue neuf jours ! Iris a dû lui promettre un grand collier d'or pour qu'elle vienne vite.",
  },
  {
    id: "hesperides",
    name: "Les Hespérides",
    plural: true,
    title: "Les nymphes du soir",
    domain: "Le jardin aux pommes d'or",
    symbol: "pomme",
    symbolName: "La pomme d'or",
    color: "#b08900",
    accent: "#fff3bf",
    description:
      "Les Hespérides sont des sœurs qui vivent tout à l'ouest du monde, là où le soleil se couche. Elles prennent soin du pommier aux pommes d'or d'Héra.",
    funFact:
      "Leur jardin est gardé par Ladon, un dragon enroulé autour de l'arbre. Tu peux le retrouver dans le jeu des objets cachés !",
  },
  {
    id: "amphitrite",
    name: "Amphitrite",
    title: "La reine de la mer",
    domain: "Les vagues et les animaux marins",
    symbol: "coquillage",
    symbolName: "Le coquillage",
    color: "#1098ad",
    accent: "#c5f6fa",
    description:
      "Amphitrite est la reine de la mer et la femme de Poséidon. Elle vit dans un palais doré au fond de l'eau, entourée de dauphins et de poissons.",
    funFact:
      "Quand Poséidon l'a demandée en mariage, elle s'est cachée ! C'est un dauphin qui l'a retrouvée et convaincue. Pour le remercier, Poséidon l'a placé parmi les étoiles.",
  },
  {
    id: "selene",
    name: "Séléné",
    title: "La déesse de la Lune",
    domain: "La Lune et la nuit",
    symbol: "lune",
    symbolName: "Le croissant de lune",
    color: "#4263eb",
    accent: "#dbe4ff",
    description:
      "Séléné est la sœur d'Hélios et d'Éos. Quand le Soleil se couche, elle traverse à son tour le ciel sur un char d'argent et éclaire la nuit.",
    funFact:
      "Chaque nuit, elle rend visite à Endymion, un jeune berger endormi pour toujours et qui ne vieillit jamais. Tu le vois sous l'arbre, sur la deuxième image ?",
  },
  {
    id: "achille",
    name: "Achille",
    title: "Le héros de la guerre de Troie",
    domain: "Le courage au combat",
    symbol: "bouclier",
    symbolName: "Le bouclier",
    color: "#c92a2a",
    accent: "#ffe3e3",
    description:
      "Achille est le guerrier grec le plus rapide et le plus courageux de la guerre de Troie. Sa maman, Thétis, est une nymphe de la mer.",
    funFact:
      "On raconte que Thétis l'a plongé bébé dans un fleuve magique pour le protéger, en le tenant par le talon. C'était donc son seul point faible : voilà pourquoi on parle du « talon d'Achille » !",
  },
  {
    id: "graces",
    name: "Les Trois Grâces",
    plural: true,
    title: "Les déesses du charme et de la joie",
    domain: "La beauté, la joie et les fêtes",
    symbol: "fleur",
    symbolName: "La fleur",
    color: "#e64980",
    accent: "#ffdeeb",
    description:
      "Aglaé, Euphrosyne et Thalie sont trois sœurs, filles de Zeus. Elles accompagnent Aphrodite, et apportent la bonne humeur à toutes les fêtes de l'Olympe.",
    funFact:
      "Leurs noms veulent dire quelque chose : Aglaé, c'est l'éclat, Euphrosyne, la joie, et Thalie, l'abondance. En Grèce, on les appelle les Charites.",
  },
  {
    id: "andromede",
    name: "Andromède",
    title: "La princesse aux étoiles",
    domain: "Le courage et les étoiles",
    symbol: "etoile",
    symbolName: "L'étoile",
    color: "#b35c00",
    accent: "#ffe8b3",
    description:
      "Andromède est une princesse d'Éthiopie. Un monstre marin menaçait son royaume, mais le héros Persée est arrivé à temps pour la sauver, et ils se sont mariés.",
    funFact:
      "Andromède, Persée et ses parents, Céphée et Cassiopée, sont tous devenus des constellations : tu peux les chercher dans le ciel !",
  },
];

function getGod(id) {
  return GODS.find((g) => g.id === id) || null;
}

function shuffleArray(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

// Portraits et cartes-attributs illustrés (Mémo, galerie, fiches, Retrouve
// les attributs). Les dieux ajoutés ensuite n'ont qu'un portrait de galerie.
const PORTRAIT_IMAGES = {
  zeus: "assets/memo/zeus.jpg",
  hera: "assets/memo/hera.jpg",
  poseidon: "assets/memo/poseidon.jpg",
  athena: "assets/memo/athena.jpg",
  apollon: "assets/memo/apollon.jpg",
  artemis: "assets/memo/artemis.jpg",
  ares: "assets/memo/ares.jpg",
  aphrodite: "assets/memo/aphrodite.jpg",
  hermes: "assets/memo/hermes.jpg",
  dionysos: "assets/memo/dionysos.jpg",
  hestia: "assets/memo/hestia.jpg",
  demeter: "assets/memo/demeter.jpg",
  hades: "assets/memo/hades.jpg",
  persephone: "assets/memo/persephone.jpg",
  heracles: "assets/memo/heracles.jpg",
  pan: "assets/memo/pan.jpg",
  hephaistos: "assets/memo/hephaistos.jpg",
  circe: "assets/memo/circe.jpg",
  hygie: "assets/memo/hygie.jpg",
  hecate: "assets/memo/hecate.jpg",
  iris: "assets/memo/iris.jpg",
};

const ATTRIBUTE_IMAGES = {
  zeus: "assets/memo/zeus-attr.jpg",
  hera: "assets/memo/hera-attr.jpg",
  poseidon: "assets/memo/poseidon-attr.jpg",
  athena: "assets/memo/athena-attr.jpg",
  apollon: "assets/memo/apollon-attr.jpg",
  artemis: "assets/memo/artemis-attr.jpg",
  ares: "assets/memo/ares-attr.jpg",
  aphrodite: "assets/memo/aphrodite-attr.jpg",
  hermes: "assets/memo/hermes-attr.jpg",
  dionysos: "assets/memo/dionysos-attr.jpg",
  hestia: "assets/memo/hestia-attr.jpg",
  demeter: "assets/memo/demeter-attr.jpg",
  hades: "assets/memo/hades-attr.jpg",
  persephone: "assets/memo/persephone-attr.jpg",
  heracles: "assets/memo/heracles-attr.jpg",
  pan: "assets/memo/pan-attr.jpg",
  hephaistos: "assets/memo/hephaistos-attr.jpg",
  circe: "assets/memo/circe-attr.jpg",
  hygie: "assets/memo/hygie-attr.jpg",
  hecate: "assets/memo/hecate-attr.jpg",
  iris: "assets/memo/iris-attr.jpg",
};

// Portraits de la galerie et des fiches (assets/galerie/), prioritaires sur
// PORTRAIT_IMAGES. Le mémo et les attributs gardent PORTRAIT_IMAGES, et le mémo
// se sert d'ici pour les dieux qui n'ont pas d'autre portrait.
const GALLERY_IMAGES = {
  zeus: "assets/galerie/zeus.jpg",
  poseidon: "assets/galerie/poseidon.jpg",
  apollon: "assets/galerie/apollon.jpg",
  artemis: "assets/galerie/artemis.jpg",
  ares: "assets/galerie/ares.jpg",
  aphrodite: "assets/galerie/aphrodite.jpg",
  hades: "assets/galerie/hades.jpg",
  persephone: "assets/galerie/persephone.jpg",
  heracles: "assets/galerie/heracles.jpg",
  circe: "assets/galerie/circe.jpg",
  iris: "assets/galerie/iris.jpg",
  iris2: "assets/galerie/iris2.jpg",
  medee: "assets/galerie/medee.jpg",
  helios: "assets/galerie/helios.jpg",
  eos: "assets/galerie/eos.jpg",
  meduse: "assets/galerie/meduse.jpg",
  hebe: "assets/galerie/hebe.jpg",
  ilithyie: "assets/galerie/ilithyie.jpg",
  hesperides: "assets/galerie/hesperides.jpg",
  amphitrite: "assets/galerie/amphitrite.jpg",
  demeter: "assets/galerie/demeter.jpg",
  hera: "assets/galerie/hera.jpg",
  hestia: "assets/galerie/hestia.jpg",
  dionysos: "assets/galerie/dionysos.jpg",
  hephaistos: "assets/galerie/hephaistos.jpg",
  hermes: "assets/galerie/hermes.jpg",
  selene: "assets/galerie/selene.jpg",
  selene2: "assets/galerie/selene2.jpg",
  hygie: "assets/galerie/hygie.jpg",
  achille: "assets/galerie/achille.jpg",
  graces: "assets/galerie/graces.jpg",
  andromede: "assets/galerie/andromede.jpg",
};
const galleryPortrait = (id) => GALLERY_IMAGES[id] || PORTRAIT_IMAGES[id];
// seconds portraits, montrés à côté du premier sur la fiche
const EXTRA_PORTRAITS = { iris: ["iris2"], selene: ["selene2"] };

function randomGods(count, excludeIds) {
  const pool = GODS.filter((g) => !excludeIds || !excludeIds.includes(g.id));
  return shuffleArray(pool).slice(0, count);
}
