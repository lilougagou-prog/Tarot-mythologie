// ============================================================================
// Mini Olympe — peintures du coloriage : couleurs, motifs, dégradés, relief
//
// Une peinture est l'un de ces objets :
//   { id, name, kind: "flat", color }
//   { id, name, kind: "gradient", stops: [...], metal }   (étiré sur la zone)
//   { id, name, kind: "pattern", motif, bg, fg, fg2 }     (répété)
// Ajouter un motif à un dieu : une ligne dans GOD_PATTERNS. Ajouter une forme :
// une fonction dans MOTIFS (repère centré, de -50 à 50).
// ============================================================================

const FLAT_PAINTS = [
  ["Rouge", "#e03131"], ["Orange", "#f76707"], ["Ambre", "#f59f00"],
  ["Jaune", "#ffd43b"], ["Vert", "#66a80f"], ["Menthe", "#12b886"],
  ["Turquoise", "#15aabf"], ["Bleu", "#1c7ed6"], ["Bleu roi", "#3b5bdb"],
  ["Violet", "#9c36b5"], ["Rose", "#e64980"], ["Cannelle", "#a15c2a"],
  ["Peau claire", "#ffe0bd"], ["Peau dorée", "#f1c27d"], ["Peau mate", "#c68642"],
  ["Peau foncée", "#8d5524"], ["Gris", "#495057"], ["Blanc", "#ffffff"],
].map(([name, color]) => ({ id: color, name, kind: "flat", color }));

const GRADIENT_PAINTS = [
  ["jour", "Ciel de jour", ["#2b8fe8", "#7cc4fa", "#e3f4ff"]],
  ["aurore", "Aurore", ["#8fb8ff", "#f7b2d9", "#ffd9a0"]],
  ["couchant", "Coucher de soleil", ["#5f3dc4", "#e8589a", "#ff9d5c", "#ffe066"]],
  ["nuit", "Nuit", ["#0a0f3c", "#2b2a7c", "#6a55c8"]],
  ["mer", "Mer", ["#8be8ee", "#1a9fc0", "#0b3d91"]],
  ["feu", "Feu", ["#d6281f", "#ff8a1f", "#ffe45c"]],
  ["prairie", "Prairie", ["#d3ee7a", "#74b816", "#2b7a35"]],
  ["petale", "Pétale", ["#ffe3ef", "#f783ac", "#c2255c"]],
  ["arcenciel", "Arc-en-ciel", ["#f03e3e", "#ff922b", "#ffe14d", "#51cf66", "#339af0", "#9c5bd6"]],
  ["or", "Or", ["#b87a0a", "#ffe98a", "#e0a520", "#fff6c4", "#c98a12", "#ffdc63", "#a86c06"], true],
  ["argent", "Argent", ["#7d8792", "#f4f7fa", "#aab4be", "#ffffff", "#8d98a3", "#e3e9ee", "#737d88"], true],
  ["bronze", "Bronze", ["#7a4218", "#e9ae78", "#b06a30", "#f7cfa4", "#8f5222", "#dd9c62", "#6d3a14"], true],
].map(([id, name, stops, metal]) => ({ id, name, kind: "gradient", stops, metal: !!metal }));

const GOD_PATTERNS = {
  zeus: [["Éclairs", "eclair", "#1c2f80", "#ffd43b"], ["Nuages", "nuage", "#74c0fc", "#ffffff"], ["Frise grecque", "frise", "#fff7e0", "#d29a12"]],
  hera: [["Plumes de paon", "plumePaon", "#0b7285", "#63e6be", "#1c2f9c"], ["Couronnes", "couronne", "#7b2a96", "#ffd43b"], ["Fleurs royales", "fleur", "#fff0f6", "#c2559a", "#ffd43b"]],
  poseidon: [["Vagues", "vague", "#1098ad", "#c5f6fa"], ["Poissons", "poisson", "#0b4f8a", "#ffb347"], ["Tridents", "trident", "#0b2f5c", "#ffd43b"]],
  demeter: [["Épis de blé", "epi", "#fff6dc", "#eab308"], ["Coquelicots", "fleur", "#f1f8d9", "#e03131", "#2b2b2b"], ["Feuilles", "feuille", "#e9f5c9", "#5c940d"]],
  athena: [["Chouettes", "chouette", "#dfe7f5", "#5b6b95", "#ffd43b"], ["Rameaux d'olivier", "rameau", "#f8f5e4", "#6b8e23"], ["Frise grecque", "frise", "#274690", "#ffd97a"]],
  apollon: [["Soleils", "soleil", "#ffe8b0", "#f08c00"], ["Notes de musique", "note", "#fff9db", "#d9480f"], ["Lauriers", "rameau", "#fff3bf", "#5c940d"]],
  artemis: [["Lunes d'argent", "lune", "#16324f", "#e9f1f8"], ["Flèches", "fleche", "#e6f7ec", "#0b7a4b"], ["Forêt", "feuille", "#1f5c3a", "#a9e34b"]],
  ares: [["Épées", "epee", "#8f1d1d", "#f1f3f5", "#ffd43b"], ["Flammes", "flamme", "#2b2b2b", "#ff6b35", "#ffd43b"], ["Frise grecque", "frise", "#c92a2a", "#ffe8a3"]],
  aphrodite: [["Cœurs", "coeur", "#ffe3ec", "#e64980"], ["Roses", "rose", "#fff5f0", "#f06595", "#c2255c"], ["Coquillages", "coquillage", "#c9f2ef", "#ff9e8a", "#fff3ee"]],
  hephaistos: [["Flammes", "flamme", "#343a40", "#ff7a1a", "#ffe066"], ["Marteaux", "marteau", "#ffe3c7", "#5f6b76", "#a15c2a"], ["Étincelles", "etoile", "#7a1f0c", "#ffc94d"]],
  hestia: [["Petites flammes", "flamme", "#7a1f2b", "#ff9a3c", "#ffe98a"], ["Maisons", "maison", "#fff0dc", "#c9622b", "#ffd97a"], ["Fleurs", "fleur", "#ffe9d2", "#e8743b", "#8a3d12"]],
  hermes: [["Ailes", "aile", "#3a8fe0", "#ffffff"], ["Messages", "lettre", "#dff0ff", "#ffffff", "#e03131"], ["Serpents", "serpent", "#fff6d6", "#2f9e6e"]],
  dionysos: [["Raisins", "raisin", "#f3ffd9", "#862e9c", "#5c940d"], ["Feuilles de vigne", "vigne", "#5b1f6e", "#a9d84b"], ["Léopard", "leopard", "#f4c26b", "#4a2c12", "#c98332"]],
  hades: [["Pierres précieuses", "gemme", "#20222e", "#5ce0e6", "#b9fbff"], ["Clés", "cle", "#3a2d5c", "#e0b84a"], ["Flammes bleues", "flamme", "#14152b", "#3f7bff", "#bfe3ff"]],
  persephone: [["Grenades", "grenade", "#fff0f0", "#c9184a", "#ffb3c1"], ["Fleurs de printemps", "fleur", "#dff7c8", "#f06fa8", "#ffe066"], ["Papillons", "papillon", "#e8defc", "#8a5bd6", "#ffd43b"]],
  heracles: [["Étoiles", "etoile", "#6b3a16", "#ffd97a"], ["Peau de lion", "leopard", "#eab65a", "#a5641f", "#d8943a"], ["Frise grecque", "frise", "#f8ead2", "#a15c2a"]],
  pan: [["Feuilles", "feuille", "#d8f5a2", "#2f7a32"], ["Notes de musique", "note", "#f4fce3", "#2f9e44"], ["Fleurettes", "fleur", "#3f8f3a", "#ffffff", "#ffd43b"]],
  circe: [["Potions", "potion", "#efe6ff", "#7048e8", "#8ce99a"], ["Lunes et étoiles", "luneEtoile", "#3b1f78", "#ffd76a"], ["Bulles magiques", "bulle", "#1f6b4a", "#a8f0b8"]],
  hygie: [["Serpents", "serpent", "#e2fbf1", "#0c9a72"], ["Gouttes", "goutte", "#d6f3ff", "#2f9fd8"], ["Herbes", "rameau", "#f0fbe4", "#3c8a3f"]],
  hecate: [["Lunes", "lune", "#2c1457", "#ffd43b"], ["Clés", "cle", "#1d1a33", "#d9b23f"], ["Lunes et étoiles", "luneEtoile", "#4a2a8a", "#ffe89a"]],
  iris: [["Arcs-en-ciel", "arc", "#e7f5ff", "#f03e3e"], ["Nuages", "nuage", "#ffd6e8", "#ffffff"], ["Gouttes", "goutte", "#fff9db", "#3bb6e6"]],
};

function godPatterns(godId) {
  return (GOD_PATTERNS[godId] || []).map(([name, motif, bg, fg, fg2], i) => ({
    id: `${godId}-motif-${i}`, name, kind: "pattern", motif, bg, fg, fg2: fg2 || fg,
  }));
}

// --- formes des motifs ------------------------------------------------------
const mo_path = (c, d, color) => {
  c.fillStyle = color;
  c.fill(new Path2D(d));
};
const mo_dot = (c, x, y, r, color, ry, rot) => {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, r, ry || r, rot || 0, 0, Math.PI * 2);
  c.fill();
};
const mo_line = (c, d, color, w) => {
  c.strokeStyle = color;
  c.lineWidth = w;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.stroke(new Path2D(d));
};
const mo_star = (c, x, y, r, color, n = 5, inner = 0.45) => {
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI / n) * i - Math.PI / 2;
    const q = i % 2 ? r * inner : r;
    c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  c.fill();
};
const mo_moon = (c, x, y, r, color) => {
  const d = `M${x + r * 0.45} ${y - r * 0.9} A${r} ${r} 0 1 0 ${x + r * 0.45} ${y + r * 0.9} A${r * 0.95} ${r * 0.95} 0 0 1 ${x + r * 0.45} ${y - r * 0.9}Z`;
  mo_path(c, d, color);
};

const MOTIFS = {
  epi(c, p) {
    c.rotate(0.3);
    mo_line(c, "M0 48 L0 -20", p.fg, 4);
    mo_dot(c, 0, -38, 6, p.fg, 12);
    for (let i = 0; i < 4; i++) {
      const y = -24 + i * 14;
      mo_dot(c, -10, y, 6, p.fg, 11, -0.6);
      mo_dot(c, 10, y, 6, p.fg, 11, 0.6);
    }
  },
  lune(c, p) { c.rotate(-0.35); mo_moon(c, 2, 0, 38, p.fg); },
  luneEtoile(c, p, k) { if (k) mo_star(c, 0, 0, 34, p.fg); else { c.rotate(-0.35); mo_moon(c, 2, 0, 38, p.fg); } },
  etoile(c, p, k) { mo_star(c, 0, 0, k ? 24 : 40, p.fg, 4, 0.3); },
  eclair(c, p) { mo_path(c, "M8 -48 L-26 6 L-4 6 L-12 48 L26 -12 L4 -12 L20 -48Z", p.fg); },
  nuage(c, p) { mo_path(c, "M-34 22 A17 17 0 0 1 -32 -12 A22 22 0 0 1 8 -22 A18 18 0 0 1 32 -10 A16 16 0 0 1 34 22Z", p.fg); },
  couronne(c, p) { mo_path(c, "M-38 28 L-42 -22 L-18 2 L0 -36 L18 2 L42 -22 L38 28Z", p.fg); mo_dot(c, 0, 14, 6, p.bg); mo_dot(c, -20, 16, 4, p.bg); mo_dot(c, 20, 16, 4, p.bg); },
  plumePaon(c, p) {
    mo_path(c, "M0 50 C-52 14 -34 -46 0 -46 C34 -46 52 14 0 50Z", p.fg);
    mo_dot(c, 0, -10, 21, "#ffd43b", 23); mo_dot(c, 0, -6, 15, "#15aabf", 17); mo_dot(c, 0, -2, 9, p.fg2, 10);
  },
  fleur(c, p) { for (let i = 0; i < 5; i++) { const a = (Math.PI * 2 * i) / 5 - Math.PI / 2; mo_dot(c, Math.cos(a) * 21, Math.sin(a) * 21, 18, p.fg, 14, a); } mo_dot(c, 0, 0, 10, p.fg2); },
  rose(c, p) {
    for (let i = 0; i < 6; i++) { const a = (Math.PI * i) / 3; mo_dot(c, Math.cos(a) * 20, Math.sin(a) * 20, 17, p.fg); }
    mo_dot(c, 0, 0, 24, p.fg);
    mo_line(c, "M0 0 C6 -8 14 0 6 9 C-4 18 -20 6 -14 -8 C-8 -24 18 -22 22 -2", p.fg2, 5);
  },
  poisson(c, p) { mo_path(c, "M-44 0 C-26 -28 8 -26 22 -4 L44 -22 L38 0 L44 22 L22 4 C8 26 -26 28 -44 0Z", p.fg); mo_dot(c, -24, -5, 4, p.bg); mo_line(c, "M-8 -12 Q0 0 -8 12", p.bg, 4); },
  trident(c, p) { mo_line(c, "M0 46 L0 -34 M-24 -30 L-24 -12 Q-24 6 0 6 Q24 6 24 -12 L24 -30", p.fg, 8); for (const x of [-24, 0, 24]) mo_path(c, `M${x - 10} ${x ? -26 : -32} L${x} ${x ? -44 : -50} L${x + 10} ${x ? -26 : -32}Z`, p.fg); },
  feuille(c, p) { c.rotate(0.6); mo_path(c, "M0 -46 C34 -20 30 20 0 36 C-30 20 -34 -20 0 -46Z", p.fg); mo_line(c, "M0 -26 L0 48", p.bg, 4); mo_line(c, "M0 34 L0 48", p.fg, 5); },
  rameau(c, p) { c.rotate(0.5); mo_line(c, "M0 48 L0 -28", p.fg, 4); mo_dot(c, 0, -38, 7, p.fg, 13); for (let i = 0; i < 3; i++) { const y = -14 + i * 21; mo_dot(c, -17, y, 7, p.fg, 15, -0.95); mo_dot(c, 17, y, 7, p.fg, 15, 0.95); } },
  chouette(c, p) {
    mo_path(c, "M-30 -44 L-12 -32 L12 -32 L30 -44 C36 -10 36 40 0 46 C-36 40 -36 -10 -30 -44Z", p.fg);
    for (const x of [-13, 13]) { mo_dot(c, x, -14, 13, "#ffffff"); mo_dot(c, x, -14, 6, "#2b2b2b"); }
    mo_path(c, "M-6 -4 L6 -4 L0 9Z", p.fg2); mo_line(c, "M-12 20 L-6 25 L0 20 L6 25 L12 20", p.bg, 4);
  },
  soleil(c, p) { mo_star(c, 0, 0, 46, p.fg, 12, 0.66); mo_dot(c, 0, 0, 23, p.bg); mo_dot(c, 0, 0, 18, p.fg); },
  note(c, p) { mo_dot(c, -18, 28, 14, p.fg, 10, -0.3); mo_dot(c, 22, 20, 14, p.fg, 10, -0.3); mo_line(c, "M-7 26 L-7 -32 L33 -40 L33 18", p.fg, 6); mo_line(c, "M-7 -26 L33 -34", p.fg, 12); },
  fleche(c, p) { c.rotate(0.75); mo_line(c, "M0 40 L0 -28", p.fg, 5); mo_path(c, "M-14 -22 L0 -50 L14 -22 L0 -30Z", p.fg); mo_line(c, "M-12 48 L0 36 L12 48 M-12 36 L0 24 L12 36", p.fg, 5); },
  epee(c, p) { c.rotate(0.75); mo_path(c, "M-7 16 L-7 -36 L0 -50 L7 -36 L7 16Z", p.fg); mo_line(c, "M-20 18 L20 18 M0 20 L0 42", p.fg2, 8); },
  coeur(c, p) { mo_path(c, "M0 40 C-62 -4 -38 -46 -14 -40 C-4 -38 0 -28 0 -24 C0 -28 4 -38 14 -40 C38 -46 62 -4 0 40Z", p.fg); },
  coquillage(c, p) { mo_path(c, "M-12 38 L12 38 L16 28 C46 14 50 -14 34 -26 C30 -42 10 -46 0 -38 C-10 -46 -30 -42 -34 -26 C-50 -14 -46 14 -16 28Z", p.fg); mo_line(c, "M0 26 L0 -28 M-7 26 L-22 -18 M7 26 L22 -18 M-11 27 L-34 4 M11 27 L34 4", p.fg2, 3.5); },
  flamme(c, p) { mo_path(c, "M4 -50 C12 -24 36 -12 32 16 C30 38 14 46 0 46 C-18 46 -34 34 -32 12 C-31 -2 -22 -8 -20 -22 C-10 -16 -8 -8 -8 -4 C2 -14 6 -32 4 -50Z", p.fg); mo_path(c, "M2 -8 C6 6 18 12 16 26 C14 38 6 41 0 41 C-10 41 -17 34 -15 22 C-13 12 0 6 2 -8Z", p.fg2); },
  marteau(c, p) { c.rotate(0.5); mo_line(c, "M0 -10 L0 44", p.fg2, 10); mo_path(c, "M-34 -40 L26 -40 L38 -28 L38 -10 L-34 -10Z", p.fg); },
  maison(c, p) { mo_path(c, "M-28 42 L-28 -4 L28 -4 L28 42Z", p.fg2); mo_path(c, "M-42 0 L0 -42 L42 0Z", p.fg); mo_path(c, "M-9 42 L-9 20 A9 9 0 0 1 9 20 L9 42Z", p.fg); },
  aile(c, p) { mo_path(c, "M-40 26 C-44 -18 -14 -42 42 -38 C36 -28 30 -24 24 -23 C30 -20 32 -19 34 -18 C28 -9 20 -6 12 -6 C18 -2 19 -1 20 0 C12 9 2 10 -6 8 C-2 12 0 14 0 16 C-12 26 -28 28 -40 26Z", p.fg); },
  lettre(c, p) { c.rotate(-0.15); mo_path(c, "M-38 -25 L38 -25 L38 27 L-38 27Z", p.fg); mo_line(c, "M-38 -25 L0 6 L38 -25 M-38 -25 L38 -25 L38 27 L-38 27Z", "#5c7fa8", 4); mo_dot(c, 0, 6, 8, p.fg2); },
  serpent(c, p) { mo_line(c, "M-14 44 C36 34 24 14 0 10 C-30 4 -28 -18 0 -20 C14 -21 20 -28 12 -38", p.fg, 11); mo_dot(c, 8, -38, 12, p.fg, 9, 0.3); mo_dot(c, 7, -41, 2.6, p.bg); },
  raisin(c, p) { [[-20, -14], [0, -14], [20, -14], [-10, 4], [10, 4], [0, 22], [0, 38]].forEach(([x, y]) => mo_dot(c, x, y, y > 30 ? 8 : 11.5, p.fg)); mo_line(c, "M0 -24 L2 -46", p.fg2, 5); mo_dot(c, 15, -36, 13, p.fg2, 7, -0.4); },
  vigne(c, p) { mo_path(c, "M0 -46 L12 -28 L32 -36 L30 -14 L48 -4 L32 10 L34 30 L12 24 L0 38 L-12 24 L-34 30 L-32 10 L-48 -4 L-30 -14 L-32 -36 L-12 -28Z", p.fg); mo_line(c, "M0 48 L0 -18 M0 12 L22 -10 M0 12 L-22 -10", p.bg, 3.5); mo_line(c, "M0 36 L0 48", p.fg, 5); },
  leopard(c, p, k) { c.rotate(k ? 1.1 : -0.4); mo_dot(c, 0, 0, 24, p.fg2, 17); mo_line(c, "M-24 -10 C-16 -26 6 -28 16 -18", p.fg, 10); mo_line(c, "M27 -4 C29 10 16 22 6 20", p.fg, 10); mo_line(c, "M-10 21 C-20 18 -27 12 -28 4", p.fg, 9); mo_dot(c, 46, 30, 7, p.fg); mo_dot(c, -44, -30, 6, p.fg); },
  gemme(c, p) { mo_path(c, "M-24 -30 L24 -30 L42 -6 L0 42 L-42 -6Z", p.fg); mo_path(c, "M-24 -30 L0 -30 L-14 -6 L-42 -6Z", p.fg2); mo_line(c, "M-42 -6 L42 -6 M-14 -6 L0 42 L14 -6 L4 -30", p.bg, 2.5); },
  cle(c, p) { c.rotate(0.5); mo_line(c, "M0 -8 L0 44 M2 42 L18 42 M2 26 L14 26", p.fg, 8); c.strokeStyle = p.fg; c.lineWidth = 8; c.beginPath(); c.arc(0, -26, 16, 0, Math.PI * 2); c.stroke(); },
  grenade(c, p) { mo_dot(c, 0, 8, 34, p.fg); mo_path(c, "M-12 -22 L-18 -46 L-6 -36 L0 -48 L6 -36 L18 -46 L12 -22Z", p.fg); [[-10, 2], [8, -2], [0, 14], [-14, 18], [15, 14], [3, 28]].forEach(([x, y]) => mo_dot(c, x, y, 5, p.fg2, 6.5)); },
  papillon(c, p) { for (const s of [-1, 1]) { mo_dot(c, s * 21, -14, 20, p.fg, 16, s * -0.6); mo_dot(c, s * 16, 17, 14, p.fg, 12, s * 0.5); mo_dot(c, s * 22, -14, 7, p.fg2); } mo_line(c, "M0 -22 L0 26", "#3b2a5c", 7); mo_line(c, "M0 -24 L-9 -40 M0 -24 L9 -40", "#3b2a5c", 3); },
  potion(c, p) { mo_path(c, "M-10 -32 L10 -32 L10 -10 C38 2 38 44 0 44 C-38 44 -38 2 -10 -10Z", p.fg); mo_path(c, "M-24 14 Q-12 6 0 14 Q12 22 24 14 C26 32 14 38 0 38 C-14 38 -26 32 -24 14Z", p.fg2); mo_path(c, "M-13 -46 L13 -46 L13 -35 L-13 -35Z", "#a15c2a"); },
  bulle(c, p) { mo_dot(c, -6, 6, 27, p.fg); mo_dot(c, -6, 6, 21, p.bg); mo_dot(c, -15, -3, 6, p.fg); mo_dot(c, 30, -28, 12, p.fg); mo_dot(c, 30, -28, 8, p.bg); mo_dot(c, 34, 30, 6, p.fg); },
  goutte(c, p) { mo_path(c, "M0 -46 C14 -18 30 -4 30 14 A30 30 0 0 1 -30 14 C-30 -4 -14 -18 0 -46Z", p.fg); mo_line(c, "M-16 14 A16 16 0 0 0 -2 30", p.bg, 5); },
  arc(c) { ["#f03e3e", "#ff922b", "#ffd43b", "#51cf66", "#339af0", "#845ef7"].forEach((color, i) => { c.strokeStyle = color; c.lineWidth = 6.5; c.lineCap = "butt"; c.beginPath(); c.arc(0, 24, 45 - i * 6, Math.PI, 0); c.stroke(); }); },
};

// Motifs en bandes : dessinent toute la tuile eux-mêmes (raccord parfait).
const TILE = 84;
const BAND_MOTIFS = {
  vague(c, p) {
    for (let row = 0; row < 3; row++) {
      const y = 14 + row * 28;
      for (let x = -42; x < TILE + 42; x += 42) mo_line(c, `M${x} ${y + 6} q10.5 -15 21 0 q10.5 15 21 0`, p.fg, 5);
    }
  },
  frise(c, p) {
    for (const y of [0, 42]) for (const x of [0, 42]) {
      mo_line(c, `M${x} ${y + 32} L${x + 34} ${y + 32} L${x + 34} ${y + 10} L${x + 12} ${y + 10} L${x + 12} ${y + 24} L${x + 24} ${y + 24} L${x + 24} ${y + 18} M${x + 34} ${y + 32} L${x + 42} ${y + 32}`, p.fg, 4);
    }
  },
};

const pe_tiles = {};
function paintTile(paint) {
  if (pe_tiles[paint.id]) return pe_tiles[paint.id];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = TILE;
  const c = canvas.getContext("2d", { willReadFrequently: true });
  c.fillStyle = paint.bg;
  c.fillRect(0, 0, TILE, TILE);
  if (BAND_MOTIFS[paint.motif]) {
    BAND_MOTIFS[paint.motif](c, paint);
  } else {
    // deux motifs en quinconce
    [0, 1].forEach((k) => {
      c.save();
      c.translate(TILE * (k ? 0.75 : 0.25), TILE * (k ? 0.75 : 0.25));
      c.scale(0.4, 0.4);
      MOTIFS[paint.motif](c, paint, k);
      c.restore();
    });
  }
  return (pe_tiles[paint.id] = { canvas, data: c.getImageData(0, 0, TILE, TILE).data });
}

const pe_hex = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const pe_ramps = {};
function paintRamp(paint) {
  if (pe_ramps[paint.id]) return pe_ramps[paint.id];
  const stops = paint.stops.map(pe_hex);
  const ramp = new Uint8Array(1024 * 3);
  for (let i = 0; i < 1024; i++) {
    const t = (i / 1023) * (stops.length - 1);
    const k = Math.min(stops.length - 2, Math.floor(t));
    const f = t - k;
    for (let n = 0; n < 3; n++) ramp[i * 3 + n] = stops[k][n] * (1 - f) + stops[k + 1][n] * f;
  }
  return (pe_ramps[paint.id] = ramp);
}

// Écrit dans out (RGB par pixel) la couleur de la peinture pour ces pixels.
// box = rectangle englobant de tout ce qui a été colorié d'un coup.
function paintPixels(paint, box, glitter, pixels, from, to, width, out) {
  const flat = paint.kind === "flat" ? pe_hex(paint.color) : null;
  const ramp = paint.kind === "gradient" ? paintRamp(paint) : null;
  const tile = paint.kind === "pattern" ? paintTile(paint).data : null;
  const skew = paint.metal ? 0.6 : 0;
  const span = !ramp ? 1 : Math.max(1, box.y1 - box.y0 + skew * (box.x1 - box.x0));
  for (let k = from; k < to; k++) {
    const i = pixels[k];
    const o = i * 3;
    const x = i % width;
    const y = (i / width) | 0;
    let r, g, b;
    if (flat) {
      [r, g, b] = flat;
    } else if (ramp) {
      const t = (Math.min(1023, Math.max(0, ((y - box.y0 + skew * (x - box.x0)) / span) * 1023)) | 0) * 3;
      r = ramp[t]; g = ramp[t + 1]; b = ramp[t + 2];
    } else {
      const t = ((y % TILE) * TILE + (x % TILE)) * 4;
      r = tile[t]; g = tile[t + 1]; b = tile[t + 2];
    }
    if (glitter) {
      // grains de paillettes : toujours au même endroit pour un pixel donné
      let h = Math.imul((x >> 1) * 374761393 + (y >> 1) * 668265263, 1274126177);
      h = ((h ^ (h >>> 15)) >>> 0) % 1000;
      const f = h < 16 ? 0.9 : h < 60 ? 0.42 : h > 970 ? -0.16 : 0;
      if (f > 0) { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
      else if (f < 0) { r *= 1 + f; g *= 1 + f; b *= 1 + f; }
    }
    out[o] = r; out[o + 1] = g; out[o + 2] = b;
  }
}

// --- relief -----------------------------------------------------------------
// Chaque forme entre deux traits est gonflée comme un coussin, puis éclairée
// d'en haut à gauche. Renvoie pour chaque pixel : < 0 ombre, > 0 lumière.
// round = largeur de l'arrondi, blur = douceur du passage ombre / lumière.
function buildRelief(luma, width, height, round, blur) {
  const size = width * height;
  const MAX = round;
  const d = new Float32Array(size);
  for (let i = 0; i < size; i++) d[i] = luma[i] <= 190 ? 0 : MAX;
  const D = Math.SQRT2;
  for (let y = 1; y < height; y++) for (let x = 1; x < width - 1; x++) {
    const i = y * width + x;
    if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - width] + 1, d[i - width - 1] + D, d[i - width + 1] + D);
  }
  for (let y = height - 2; y >= 0; y--) for (let x = width - 2; x > 0; x--) {
    const i = y * width + x;
    if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + width] + 1, d[i + width + 1] + D, d[i + width - 1] + D);
  }
  for (let i = 0; i < size; i++) {
    const u = 1 - d[i] / MAX;
    d[i] = MAX * Math.sqrt(Math.max(0, 1 - u * u));
  }
  let a = d;
  let b = new Float32Array(size);
  const R = blur;
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < height; y++) {
      let sum = 0;
      const row = y * width;
      for (let x = -R; x <= R; x++) sum += a[row + Math.min(width - 1, Math.max(0, x))];
      for (let x = 0; x < width; x++) {
        b[row + x] = sum / (2 * R + 1);
        sum += a[row + Math.min(width - 1, x + R + 1)] - a[row + Math.max(0, x - R)];
      }
    }
    for (let x = 0; x < width; x++) {
      let sum = 0;
      for (let y = -R; y <= R; y++) sum += b[Math.min(height - 1, Math.max(0, y)) * width + x];
      for (let y = 0; y < height; y++) {
        a[y * width + x] = sum / (2 * R + 1);
        sum += b[Math.min(height - 1, y + R + 1) * width + x] - b[Math.max(0, y - R) * width + x];
      }
    }
  }
  const out = new Float32Array(size);
  for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
    const i = y * width + x;
    const light = (a[i + 1] - a[i - 1]) * 0.5 * 0.6 + (a[i + width] - a[i - width]) * 0.5 * 0.8;
    out[i] = Math.max(-1, Math.min(1, light * 0.75));
  }
  return out;
}

// Réglages par matière :
//   objet  : brillant, avec reflets blancs (vases, bijoux, armes...)
//   tissu  : mat, grands plis doux
//   cheveux: mat, mèches un peu plus marquées (aussi pelages et plumes)
//   terrain: très léger (rochers et sols, pleins de petits traits)
//   fond   : aucun relief
// dark / light : force des ombres et de la lumière ; soft : relief adouci ;
// rich : les ombres restent dans la teinte de la couleur au lieu de grisonner.
const MATERIALS = {
  objet: { dark: 0.5, light: 0.5, rich: 0, soft: false },
  tissu: { dark: 0.26, light: 0.16, rich: 1.5, soft: true },
  cheveux: { dark: 0.3, light: 0.09, rich: 1, soft: false },
  terrain: { dark: 0.2, light: 0.1, rich: 1, soft: false },
  fond: null,
};
const GROUP_MATERIALS = {
  ciel: "fond", fond: "fond", cadre: "fond", mer: "fond", disque: "fond", peau: "fond",
  robe: "tissu", toge: "tissu", tunique: "tissu", cape: "tissu", ceinture: "tissu", bandeau: "tissu", galon: "tissu", nuages: "tissu",
  falaise: "terrain", falaise2: "terrain", chemin: "terrain", sol: "terrain", plaine: "terrain", riviere: "terrain",
  rochers: "terrain", montagne: "terrain", montagnes: "terrain", colline: "terrain", collines: "terrain", champ: "terrain", terre: "terrain",
  cheveux: "cheveux", biche: "cheveux", oreilles: "cheveux", cerbere: "cheveux", colombe: "cheveux", chouette1: "cheveux",
  chouette2: "cheveux", paon: "cheveux", queue: "cheveux", ailes: "cheveux", ailes2: "cheveux", ailes3: "cheveux",
  plumes: "cheveux", plumes2: "cheveux", plumes3: "cheveux",
};

// --- pastilles de la palette ------------------------------------------------
function paintSwatchStyle(el, paint) {
  if (paint.kind === "stamp") el.style.background = `#fff url(${stampSprite(paint.motif).toDataURL()}) center / contain no-repeat`;
  else if (paint.kind === "eraser") el.textContent = "🧽";
  else if (paint.kind === "flat") el.style.background = paint.color;
  else if (paint.kind === "gradient") el.style.background = `linear-gradient(${paint.metal ? 135 : 180}deg, ${paint.stops.join(", ")})`;
  else {
    el.style.backgroundImage = `url(${paintTile(paint).canvas.toDataURL()})`;
    el.style.backgroundSize = "56px 56px";
  }
}
