// ============================================================================
// Mini Olympe — tampons du coloriage : autocollants posés par-dessus le dessin
//
// Un tampon posé = { motif, x, y, size, angle } (pixels du dessin).
// Chaque dieu propose d'abord ses propres symboles, puis les tampons communs.
// Les formes viennent de MOTIFS (peintures.js), plus STAMP_SHAPES ci-dessous.
// ============================================================================

// motif : [nom affiché, couleur principale, couleur secondaire]
const STAMPS = {
  etoileCinq: ["Étoile", "#ffc928"],
  coeur: ["Cœur", "#f0437c"],
  fleur: ["Fleur", "#ff7eb6", "#ffd43b"],
  papillon: ["Papillon", "#8a5bd6", "#ffd43b"],
  soleil: ["Soleil", "#ffa51f"],
  lune: ["Lune", "#ffd043"],
  arc: ["Arc-en-ciel", "#f03e3e"],
  nuage: ["Nuage", "#9ad4ff"],
  eclair: ["Éclair", "#ffb800"],
  couronne: ["Couronne", "#f5b301"],
  chouette: ["Chouette", "#8a6a4f", "#ffb02e"],
  poisson: ["Poisson", "#ff8a3d"],
  gemme: ["Diamant", "#37c8e0", "#b9f4ff"],
  note: ["Notes de musique", "#5f5bd6"],
  feuille: ["Feuille", "#4fa83d"],
  rose: ["Rose", "#f0527f", "#b3134b"],
  coquillage: ["Coquillage", "#ff9e8a", "#fff3ee"],
  flamme: ["Flamme", "#ff7a1a", "#ffe066"],
  epi: ["Épi de blé", "#e0a210"],
  trident: ["Trident", "#1c86c9"],
  plumePaon: ["Plume de paon", "#2fb78f", "#1c2f9c"],
  rameau: ["Rameau", "#6b9a2e"],
  fleche: ["Flèche", "#0f8a5a"],
  epee: ["Épée", "#8d99a6", "#d9a520"],
  marteau: ["Marteau", "#6c7a87", "#a15c2a"],
  maison: ["Maison", "#d9652b", "#ffd97a"],
  aile: ["Aile", "#63b3f4"],
  lettre: ["Message", "#eaf4ff", "#e03131"],
  serpent: ["Serpent", "#2f9e6e"],
  raisin: ["Raisin", "#8e35a8", "#5c940d"],
  vigne: ["Feuille de vigne", "#6fae2c"],
  cle: ["Clé", "#d9a92f"],
  grenade: ["Grenade", "#d41f50", "#ffb3c1"],
  potion: ["Potion", "#7048e8", "#8ce99a"],
  bulle: ["Bulles", "#4fc3a1"],
  goutte: ["Goutte", "#3bb0ea"],
};
const COMMON_STAMPS = [
  "etoileCinq", "coeur", "fleur", "papillon", "soleil", "lune", "arc", "nuage", "eclair",
  "couronne", "chouette", "poisson", "gemme", "note", "feuille", "rose", "flamme",
];
const STAMP_COUNT = 17; // + la gomme = deux rangées de 9 dans la palette
const STAMP_SIZES = { petit: 72, moyen: 120, grand: 190 }; // px, pour un dessin de 850 px

const STAMP_SHAPES = {
  etoileCinq: (c, p) => mo_star(c, 0, 3, 46, p.fg, 5, 0.5),
};

const STAMP_ERASER = { id: "gomme", name: "Enlever un tampon", kind: "eraser" };

function godStamps(godId) {
  const own = (GOD_PATTERNS[godId] || []).map((pattern) => pattern[1]);
  const motifs = [...new Set([...own, ...COMMON_STAMPS])].filter((motif) => STAMPS[motif]).slice(0, STAMP_COUNT);
  return [...motifs.map((motif) => ({ id: `tampon-${motif}`, name: STAMPS[motif][0], kind: "stamp", motif })), STAMP_ERASER];
}

// Image de l'autocollant : la forme, entourée d'un bord blanc.
const SPRITE = 320;
const stampSprites = {};
function stampSprite(motif) {
  if (stampSprites[motif]) return stampSprites[motif];
  const layer = () => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SPRITE;
    return canvas;
  };
  const [, fg, fg2] = STAMPS[motif];
  const shape = layer();
  const c = shape.getContext("2d");
  c.translate(SPRITE / 2, SPRITE / 2);
  c.scale(2.6, 2.6);
  (STAMP_SHAPES[motif] || MOTIFS[motif])(c, { bg: "#ffffff", fg, fg2: fg2 || fg }, 0);

  const white = layer();
  const w = white.getContext("2d");
  w.drawImage(shape, 0, 0);
  w.globalCompositeOperation = "source-in";
  w.fillStyle = "#ffffff";
  w.fillRect(0, 0, SPRITE, SPRITE);

  const border = layer();
  const b = border.getContext("2d");
  for (let k = 0; k < 24; k++) b.drawImage(white, Math.cos((k * Math.PI) / 12) * 13, Math.sin((k * Math.PI) / 12) * 13);

  const sprite = layer();
  const s = sprite.getContext("2d");
  s.shadowColor = "rgba(20, 20, 50, 0.45)";
  s.shadowBlur = 9;
  s.shadowOffsetY = 3;
  s.drawImage(border, 0, 0);
  s.shadowColor = "transparent";
  s.drawImage(shape, 0, 0);
  return (stampSprites[motif] = sprite);
}

function drawStamps(c, stamps) {
  stamps.forEach((stamp) => {
    if (!STAMPS[stamp.motif]) return; // tampon retiré depuis
    c.save();
    c.translate(stamp.x, stamp.y);
    c.rotate(stamp.angle);
    c.drawImage(stampSprite(stamp.motif), -stamp.size / 2, -stamp.size / 2, stamp.size, stamp.size);
    c.restore();
  });
}

// Numéro du tampon posé sous ce point (le plus récent d'abord), ou -1.
// margin : tolérance en plus, pour viser les petits tampons avec le doigt.
function stampAt(stamps, x, y, margin) {
  for (let k = stamps.length - 1; k >= 0; k--) {
    if (Math.hypot(stamps[k].x - x, stamps[k].y - y) < stamps[k].size * 0.42 + margin) return k;
  }
  return -1;
}
