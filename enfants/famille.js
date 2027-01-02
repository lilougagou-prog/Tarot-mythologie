// ============================================================================
// Mini Olympe — l'arbre de famille (#/famille/<id>)
//
// On touche une personne : elle passe au centre, avec ses parents au-dessus,
// ses frères et sœurs à côté, ses enfants en dessous. Tout se déduit de
// FAMILY_PARENTS ; il suffit d'y ajouter une ligne pour ajouter quelqu'un.
// Les légendes se contredisent parfois : on suit surtout Hésiode, et
// FAMILY_NOTES signale les autres versions importantes.
// ============================================================================

// Personnages sans fiche dans la galerie : [nom, titre, emoji]
const FAMILY_OTHERS = {
  ouranos: ["Ouranos", "Le Ciel", "🌌"],
  gaia: ["Gaïa", "La Terre", "🌍"],
  pontos: ["Pontos", "Les flots de la mer", "🌊"],
  nyx: ["Nyx", "La Nuit", "🌑"],
  cronos: ["Cronos", "Le roi des Titans", "👑"],
  rhea: ["Rhéa", "La maman des dieux", "🦁"],
  hyperion: ["Hypérion", "Un Titan de la lumière", "✨"],
  theia: ["Théia", "Une Titanide brillante", "💎"],
  coios: ["Coios", "Un Titan", "⭐"],
  phoibe: ["Phoibé", "Une Titanide", "🔆"],
  leto: ["Léto", "La maman des jumeaux", "🌴"],
  asteria: ["Astéria", "Les étoiles filantes", "🌠"],
  perses: ["Persès", "Un Titan", "⚔️"],
  metis: ["Métis", "La déesse de la ruse", "🧠"],
  maia: ["Maïa", "Une nymphe des montagnes", "⛰️"],
  semele: ["Sémélé", "Une princesse de Thèbes", "👸"],
  alcmene: ["Alcmène", "Une reine", "👸"],
  eurynome: ["Eurynomé", "Une nymphe de l'Océan", "🐚"],
  danae: ["Danaé", "Une princesse d'Argos", "👸"],
  europe: ["Europe", "Une princesse", "🐂"],
  perseis: ["Perséis", "Une nymphe de l'Océan", "🐚"],
  eetes: ["Éétès", "Le roi de Colchide", "🐏"],
  idyia: ["Idyia", "Une nymphe de l'Océan", "🐚"],
  pasiphae: ["Pasiphaé", "La reine de Crète", "👑"],
  minos: ["Minos", "Le roi de Crète", "🌀"],
  ariane: ["Ariane", "La princesse au fil", "🧶"],
  coronis: ["Coronis", "Une princesse", "👸"],
  epione: ["Épioné", "Celle qui apaise", "🌿"],
  thaumas: ["Thaumas", "Un dieu de la mer", "🌊"],
  electre: ["Électre", "Une nymphe de l'Océan", "🐚"],
  neree: ["Nérée", "Le vieux sage de la mer", "🌊"],
  doris: ["Doris", "Une nymphe de l'Océan", "🐚"],
  thetis: ["Thétis", "Une nymphe de la mer", "🐬"],
  pelee: ["Pélée", "Un roi de Grèce", "🛡️"],
  phorcys: ["Phorcys", "Un dieu de la mer", "🦀"],
  ceto: ["Céto", "Une déesse de la mer", "🐋"],
  cephee: ["Céphée", "Le roi d'Éthiopie", "👑"],
  cassiopee: ["Cassiopée", "La reine d'Éthiopie", "👑"],
  electryon: ["Électryon", "Un roi", "👑"],
  eros: ["Éros", "Le petit dieu de l'amour", "💘"],
  triton: ["Triton", "Un dieu de la mer", "🧜‍♂️"],
  pegase: ["Pégase", "Le cheval ailé", "🐎"],
  jason: ["Jason", "Le chef des Argonautes", "⛵"],
  tithon: ["Tithon", "Un prince de Troie", "🦗"],
  endymion: ["Endymion", "Le berger endormi", "🐑"],
  asterios: ["Astérios", "Un roi de Crète", "👑"],
  zephyr: ["Zéphyr", "Le vent doux de l'ouest", "🍃"],
  notos: ["Notos", "Le vent du sud", "🌧️"],
  orithye: ["Orithye", "Une princesse d'Athènes", "👸"],
  zetes: ["Zétès", "Un Argonaute ailé", "🪽"],
  calais: ["Calaïs", "Un Argonaute ailé", "🪽"],
  crios: ["Crios", "Un Titan", "⭐"],
  eurybie: ["Eurybie", "Une déesse de la mer", "🌊"],
  laomedon: ["Laomédon", "Un roi de Troie", "👑"],
  priam: ["Priam", "Le roi de Troie", "👑"],
  hecube: ["Hécube", "La reine de Troie", "👑"],
  andromaque: ["Andromaque", "La femme d'Hector", "💐"],
  astyanax: ["Astyanax", "Le petit prince de Troie", "👶"],
  paris: ["Pâris", "Un prince de Troie", "🏹"],
  cassandre: ["Cassandre", "Celle qui voit l'avenir", "🔮"],
  autolycos: ["Autolycos", "Le roi des voleurs", "🦊"],
  chione: ["Chioné", "Une princesse", "👸"],
  anticlee: ["Anticlée", "La maman d'Ulysse", "💐"],
  laerte: ["Laërte", "L'ancien roi d'Ithaque", "🌳"],
  penelope: ["Pénélope", "La reine d'Ithaque", "🧵"],
  telemaque: ["Télémaque", "Le prince d'Ithaque", "⛵"],
  clito: ["Clito", "Une jeune fille de l'Atlantide", "🏝️"],
  egee: ["Égée", "Le roi d'Athènes", "👑"],
  ethra: ["Éthra", "Une princesse", "👸"],
};

// enfant -> parents (papa d'abord quand les deux sont connus)
const FAMILY_PARENTS = {
  cronos: ["ouranos", "gaia"], rhea: ["ouranos", "gaia"], hyperion: ["ouranos", "gaia"],
  theia: ["ouranos", "gaia"], coios: ["ouranos", "gaia"], phoibe: ["ouranos", "gaia"],
  neree: ["pontos", "gaia"], thaumas: ["pontos", "gaia"], phorcys: ["pontos", "gaia"], ceto: ["pontos", "gaia"],
  hestia: ["cronos", "rhea"], demeter: ["cronos", "rhea"], hera: ["cronos", "rhea"],
  hades: ["cronos", "rhea"], poseidon: ["cronos", "rhea"], zeus: ["cronos", "rhea"],
  helios: ["hyperion", "theia"], selene: ["hyperion", "theia"], eos: ["hyperion", "theia"],
  leto: ["coios", "phoibe"], asteria: ["coios", "phoibe"],
  eurybie: ["pontos", "gaia"], crios: ["ouranos", "gaia"],
  perses: ["crios", "eurybie"], astraios: ["crios", "eurybie"],
  hecate: ["perses", "asteria"],
  boree: ["astraios", "eos"], zephyr: ["astraios", "eos"], notos: ["astraios", "eos"],
  zetes: ["boree", "orithye"], calais: ["boree", "orithye"],
  priam: ["laomedon"], tithon: ["laomedon"],
  hector: ["priam", "hecube"], paris: ["priam", "hecube"], cassandre: ["priam", "hecube"],
  astyanax: ["hector", "andromaque"],
  autolycos: ["hermes", "chione"], anticlee: ["autolycos"],
  ulysse: ["laerte", "anticlee"], telemaque: ["ulysse", "penelope"],
  atlas: ["poseidon", "clito"],
  thesee: ["egee", "ethra"],
  ares: ["zeus", "hera"], hephaistos: ["zeus", "hera"], hebe: ["zeus", "hera"], ilithyie: ["zeus", "hera"],
  athena: ["zeus", "metis"],
  artemis: ["zeus", "leto"], apollon: ["zeus", "leto"],
  hermes: ["zeus", "maia"], dionysos: ["zeus", "semele"], persephone: ["zeus", "demeter"],
  graces: ["zeus", "eurynome"], heracles: ["zeus", "alcmene"], persee: ["zeus", "danae"], minos: ["zeus", "europe"],
  circe: ["helios", "perseis"], eetes: ["helios", "perseis"], pasiphae: ["helios", "perseis"],
  medee: ["eetes", "idyia"], ariane: ["minos", "pasiphae"],
  asclepios: ["apollon", "coronis"], hygie: ["asclepios", "epione"],
  iris: ["thaumas", "electre"],
  amphitrite: ["neree", "doris"], thetis: ["neree", "doris"],
  achille: ["pelee", "thetis"],
  triton: ["poseidon", "amphitrite"], pegase: ["poseidon", "meduse"], meduse: ["phorcys", "ceto"],
  hesperides: ["nyx"],
  andromede: ["cephee", "cassiopee"], electryon: ["persee", "andromede"], alcmene: ["electryon"],
  eros: ["ares", "aphrodite"],
};

const FAMILY_COUPLES = [
  ["zeus", "hera"], ["poseidon", "amphitrite"], ["hades", "persephone"], ["hephaistos", "aphrodite"],
  ["heracles", "hebe"], ["dionysos", "ariane"], ["persee", "andromede"], ["jason", "medee"],
  ["hector", "andromaque"], ["ulysse", "penelope"], ["asterios", "europe"], ["boree", "orithye"],
  ["priam", "hecube"], ["laerte", "anticlee"], ["crios", "eurybie"], ["astraios", "eos"],
  ["tithon", "eos"], ["endymion", "selene"], ["cronos", "rhea"], ["ouranos", "gaia"], ["hyperion", "theia"],
  ["coios", "phoibe"], ["perses", "asteria"], ["helios", "perseis"], ["eetes", "idyia"], ["minos", "pasiphae"],
  ["asclepios", "epione"], ["thaumas", "electre"], ["neree", "doris"], ["pelee", "thetis"],
  ["phorcys", "ceto"], ["cephee", "cassiopee"],
];

const FAMILY_NOTES = {
  astraios: "Persès, le papa d'Hécate, est son frère : Astréos est donc l'oncle d'Hécate !",
  hector: "Son oncle Tithon est l'amoureux d'Éos, la déesse de l'aurore !",
  ulysse: "Hermès, le dieu le plus malin, est son arrière-grand-père : voilà d'où vient sa ruse !",
  asclepios: "Apollon est son papa, et Hygie, la déesse de la santé, est sa fille. On soigne de père en fille !",
  atlas: "Ses parents ont eu cinq fois des jumeaux : dix garçons, qui sont devenus les dix rois de l'Atlantide !",
  asterios: "Astérios est le papa adoptif de Minos, dont le papa de naissance est Zeus.",
  boree: "Sa maman est Éos, l'aurore, et son papa Astréos, le Titan des étoiles. Hécate est sa cousine !",
  persee: "Persée est l'arrière-grand-père d'Héraclès : une vraie famille de héros !",
  thesee: "Dans une autre version, son papa est Poséidon. Ariane, qui lui a donné le fil, est la fille du roi Minos.",
  zeus: "Zeus est le plus jeune de ses frères et sœurs, et pourtant c'est lui le roi ! Chez les dieux, il arrive souvent qu'on se marie en famille.",
  hera: "Héra est à la fois la sœur et l'épouse de Zeus. C'était courant chez les dieux !",
  hestia: "Hestia est l'aînée : c'est la grande sœur de Zeus.",
  aphrodite: "Aphrodite est née de l'écume de la mer : elle n'a pas de maman. Dans une autre version, elle est la fille de Zeus et de Dioné.",
  hephaistos: "Dans une autre version, Héra a eu Héphaïstos toute seule, sans Zeus !",
  athena: "Athéna est sortie de la tête de Zeus, tout habillée et casquée !",
  apollon: "Artémis est sa sœur jumelle. Hygie, la déesse de la santé, est sa petite-fille !",
  artemis: "Apollon est son frère jumeau. Par sa maman Léto, elle est aussi la cousine d'Hécate !",
  hecate: "Sa maman Astéria est la sœur de Léto : Hécate est donc la cousine d'Apollon et d'Artémis !",
  persephone: "Hadès, son mari, est aussi son oncle : c'est le frère de Zeus et de Déméter.",
  hades: "Perséphone, sa femme, est la fille de Zeus et de Déméter, son frère et sa sœur.",
  heracles: "Persée est l'arrière-grand-père d'Héraclès : une vraie famille de héros !",
  andromede: "Andromède est l'arrière-grand-mère d'Héraclès !",
  medee: "Circé est sa tante, et Hélios son grand-père. Ariane, la princesse au fil, est sa cousine !",
  circe: "Circé est la tante de Médée et la fille du Soleil.",
  helios: "Le Soleil, la Lune et l'Aurore sont frère et sœurs ! Et Médée est sa petite-fille.",
  selene: "Le Soleil, la Lune et l'Aurore sont frère et sœurs !",
  eos: "Le Soleil, la Lune et l'Aurore sont frère et sœurs !",
  iris: "Son papa Thaumas est le frère de Nérée : Iris est donc la cousine d'Amphitrite !",
  amphitrite: "Thétis, la maman d'Achille, est sa sœur : Amphitrite est donc la tante d'Achille !",
  achille: "Sa maman Thétis est la sœur d'Amphitrite : la reine de la mer est sa tante !",
  meduse: "Ses deux sœurs, Sthéno et Euryale, sont aussi des Gorgones.",
  hesperides: "Dans une autre version, leur papa est l'autre Atlas, le géant qui porte le ciel.",
  hygie: "Apollon est son grand-père.",
  dionysos: "Il a épousé Ariane, celle qui a aidé Thésée à sortir du Labyrinthe avec son fil.",
  cronos: "Les Titans ont régné avant les dieux de l'Olympe.",
  gaia: "Gaïa, la Terre, est la grand-mère ou l'arrière-grand-mère de presque tout le monde !",
};

const fa_person = (id) => {
  const god = getGod(id);
  if (god) return { id, name: god.name, title: god.title, color: god.color, god };
  const [name, title, emoji] = FAMILY_OTHERS[id];
  return { id, name, title, color: "#868e96", emoji };
};
const fa_exists = (id) => !!getGod(id) || !!FAMILY_OTHERS[id];
const fa_parents = (id) => FAMILY_PARENTS[id] || [];

function familyOf(id) {
  const parents = fa_parents(id);
  const everyone = Object.keys(FAMILY_PARENTS).sort((a, b) => byName(fa_person(a), fa_person(b)));
  const shared = (other) => fa_parents(other).filter((p) => parents.includes(p)).length;
  const others = everyone.filter((other) => other !== id);
  return {
    grandparents: [...new Set(parents.flatMap(fa_parents))],
    parents,
    siblings: others.filter((o) => shared(o) > 0 && shared(o) === parents.length),
    halves: others.filter((o) => shared(o) > 0 && shared(o) < parents.length),
    partners: FAMILY_COUPLES.filter((c) => c.includes(id)).map((c) => c.find((x) => x !== id)),
    children: everyone.filter((other) => fa_parents(other).includes(id)),
  };
}

// portrait rond cadré sur le visage (réglé dans LIVING, vivant.js)
function fa_face(person) {
  if (!person.god) return `<span class="fam-face fam-emoji" aria-hidden="true">${person.emoji}</span>`;
  const { face: [x, y] } = LIVING[person.id] || { face: [50, 25] };
  const zoom = person.god.plural ? 1.05 : 1.9;
  const at = (center, size) => Math.min(100, Math.max(0, ((center / 100) * size - 0.5) / (size - 1) * 100)).toFixed(1);
  return `<span class="fam-face" aria-hidden="true" style="background-image:url('${galleryPortrait(person.id)}');background-size:${zoom * 100}% auto;background-position:${at(x, zoom)}% ${at(y, (zoom * 4) / 3)}%"></span>`;
}

function fa_card(id, caption) {
  const person = fa_person(id);
  return `<a class="fam-card" href="#/famille/${id}" style="--god-color:${person.color}">
    ${fa_face(person)}<span class="fam-name">${person.name}</span>${caption ? `<span class="fam-caption">${caption}</span>` : ""}</a>`;
}

function fa_row(label, ids, caption, small) {
  if (!ids.length) return "";
  return `<section class="fam-row${small ? " fam-small" : ""}"><h3>${label}</h3>
    <div class="fam-cards">${ids.map((id) => fa_card(id, caption && caption(id))).join("")}</div></section>`;
}

function renderFamille(container, param) {
  const id = param || "zeus";
  if (!fa_exists(id)) {
    container.innerHTML = `<p class="empty-msg">Ce personnage n'est pas dans l'arbre.</p>`;
    return;
  }
  const person = fa_person(id);
  const family = familyOf(id);
  const plural = !!(person.god && person.god.plural);
  const line = `<div class="fam-line" aria-hidden="true"></div>`;
  const withParent = (child) => {
    const other = fa_parents(child).find((p) => p !== id);
    return other ? `avec ${fa_person(other).name}` : "";
  };
  const above = fa_row("Grands-parents", family.grandparents, null, true);
  const wrap = document.createElement("section");
  wrap.className = "fam-screen";
  wrap.style.setProperty("--god-color", person.color);
  wrap.innerHTML = `
    <p class="screen-intro">Touche un portrait pour voir sa famille&nbsp;!</p>
    ${above ? above + line : ""}
    ${family.parents.length ? fa_row(family.parents.length > 1 ? "Parents" : plural ? "Leur maman" : "Parent", family.parents) + line : ""}
    <div class="fam-center">
      <div class="fam-me">${fa_face(person)}<h2>${person.name}</h2><p>${person.title}</p></div>
      ${family.partners.length ? `<div class="fam-love" aria-hidden="true">❤️</div>${family.partners.map((p) => fa_card(p)).join("")}` : ""}
    </div>
    ${FAMILY_NOTES[id] ? `<p class="fam-note">💡 ${frenchSpaces(FAMILY_NOTES[id])}</p>` : ""}
    ${person.god ? `<a class="btn btn-primary fam-open" href="#/dieu/${id}">📖 Voir ${plural ? "leur" : "sa"} fiche</a>` : ""}
    ${family.children.length ? line + fa_row(family.children.length > 1 ? "Enfants" : "Enfant", family.children, withParent) : ""}
    ${fa_row("Frères et sœurs", family.siblings, null, true)}
    ${fa_row("Demi-frères et demi-sœurs", family.halves, null, true)}
  `;
  container.appendChild(wrap);
}
