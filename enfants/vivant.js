// ============================================================================
// Mini Olympe — portraits vivants (galerie des dieux et fiches)
//
// Chaque portrait a un zoom très lent vers le visage (styles.css), des éclats
// qui scintillent sur ses bijoux, des lueurs (flammes, foudre, potions) et de
// petites formes qui montent ou qui tombent (cœurs, feuilles, notes...).
// Seuls les portraits visibles à l'écran sont animés, et rien ne bouge si
// l'appareil demande moins d'animations.
//
// Positions en % du portrait :
//   face: [x, y] ; zoom: 1.24          centre du zoom, et agrandissement maximal
//   shine: [[x, y], ...]               éclats
//   glow: [[x, y, rayon, couleur]]     lueurs qui vacillent ; flash: éclair lent
//   float: { motif, colors, up, from } formes ; motif de MOTIFS (peintures.js)
//          ou "braise" ; from: [x, y, dispersion] pour partir d'un point précis
// ============================================================================
const LIVING = {
  zeus: { face: [54, 24], shine: [[77, 41], [84, 60], [47, 72]], glow: [[8, 20, 30, "#fff3b0"], [13, 58, 26, "#fff3b0"]], flash: true, float: { motif: "braise", colors: ["#fff3a0", "#ffffff"], up: true, from: [12, 50, 12] } },
  hera: { face: [51, 26], shine: [[50, 3], [36, 51], [53, 53], [53, 83], [54, 96], [41, 37]], float: { motif: "plumePaon", colors: ["#2fb78f"], fg2: "#1c2f9c" } },
  poseidon: { face: [61, 28], shine: [[13, 28], [14, 5], [33, 30], [31, 66]], float: { motif: "bulle", colors: ["#d8f4ff"], up: true } },
  demeter: { face: [53, 19], shine: [[48, 45], [44, 73], [42, 30], [61, 30], [77, 56]], float: { motif: "epi", colors: ["#f2b824"] } },
  athena: { face: [45, 31], zoom: 1.16, shine: [[5, 13], [45, 18], [58, 46], [36, 69], [67, 74]], float: { motif: "rameau", colors: ["#c9a94a", "#8fae4a"] } },
  apollon: { face: [48, 17], shine: [[11, 44], [64, 36], [49, 4], [41, 79], [80, 52]], glow: [[49, 14, 44, "#ffe9a0"]], float: { motif: "note", colors: ["#ffffff", "#ffe066"], up: true } },
  artemis: { face: [55, 23], shine: [[46, 8], [36, 60], [25, 76]], float: { motif: "feuille", colors: ["#6fae2c", "#a3c948"] } },
  ares: { face: [58, 26], shine: [[6, 18], [80, 86], [58, 12], [63, 43]], float: { motif: "braise", colors: ["#ffb347", "#ff6b35"], up: true } },
  aphrodite: { face: [46, 19], shine: [[38, 9], [58, 11], [49, 57], [46, 38], [8, 88]], float: { motif: "coeur", colors: ["#ff7eb6", "#ffb3d1"], up: true } },
  hephaistos: { face: [60, 18], shine: [[51, 84], [41, 35], [66, 34]], glow: [[2, 55, 26, "#ff8a2a"], [52, 95, 24, "#ffb340"]], float: { motif: "braise", colors: ["#ffb347", "#ff7a1a"], up: true, from: [52, 94, 12] } },
  hestia: { face: [50, 19], shine: [[49, 46], [51, 81], [41, 29], [60, 29]], glow: [[49, 61, 24, "#ffc04a"], [10, 48, 20, "#ff9a3c"], [91, 66, 9, "#ffc04a"]], float: { motif: "braise", colors: ["#ffd27a", "#ff9a3c"], up: true, from: [49, 60, 8] } },
  hermes: { face: [68, 25], shine: [[18, 21], [48, 9], [76, 44], [50, 85], [26, 31]], float: { motif: "aile", colors: ["#ffffff"] } },
  dionysos: { face: [51, 14], shine: [[11, 26], [94, 2], [42, 33], [74, 39]], float: { motif: "vigne", colors: ["#8fbf3a", "#a04fc0"] } },
  hades: { face: [49, 24], shine: [[40, 8], [62, 9], [66, 45], [69, 81]], glow: [[49, 14, 40, "#8f7bff"]], float: { motif: "braise", colors: ["#b3a4ff", "#7f6bff"], up: true } },
  persephone: { face: [66, 33], shine: [[31, 50], [22, 38], [34, 77], [50, 62]], float: { motif: "fleur", colors: ["#ff6b81", "#ffc2dd"], fg2: "#ffd43b" } },
  heracles: { face: [44, 22], shine: [[40, 75], [28, 50]], float: { motif: "etoile", colors: ["#ffd43b", "#fff3bf"] } },
  circe: { face: [43, 15], shine: [[41, 4], [43, 52], [7, 49], [34, 16]], glow: [[7, 47, 16, "#e0b0ff"]], float: { motif: "etoile", colors: ["#ffe066", "#e0b0ff"], up: true } },
  hygie: { face: [46, 16], zoom: 1.14, shine: [[25, 31], [53, 31], [37, 45], [84, 9], [65, 46]], float: { motif: "feuille", colors: ["#4fa83d", "#9fd356"] } },
  hecate: { face: [51, 31], zoom: 1.14, shine: [[51, 23], [51, 66], [19, 77], [12, 5]], glow: [[95, 39, 20, "#ffb340"], [51, 20, 46, "#e8d4b8"]], float: { motif: "etoile", colors: ["#ffffff", "#ffe9a8"] } },
  iris: { face: [59, 27], shine: [[61, 45], [55, 67], [52, 20], [20, 15], [90, 10]], float: { motif: "braise", colors: ["#ff6b6b", "#ffb347", "#ffe066", "#69db7c", "#4dabf7", "#b197fc"], up: true } },
  iris2: { face: [60, 28], shine: [[36, 20], [50, 66], [62, 44]], float: { motif: "braise", colors: ["#ff6b6b", "#ffb347", "#ffe066", "#69db7c", "#4dabf7", "#b197fc"], up: true } },
  medee: { face: [49, 18], shine: [[49, 7], [39, 23], [59, 23], [42, 48], [52, 63]], glow: [[77, 71, 28, "#b060ff"], [7, 72, 16, "#ffc04a"]], float: { motif: "etoile", colors: ["#d9a8ff", "#ffe066"], up: true, from: [77, 66, 14] } },
  helios: { face: [35, 24], shine: [[35, 7], [22, 36], [53, 45], [87, 94]], glow: [[35, 20, 50, "#ffe680"]], float: { motif: "braise", colors: ["#ffe066", "#ffb347"], up: true } },
  eos: { face: [43, 20], shine: [[32, 11], [54, 11], [52, 39]], glow: [[91, 47, 28, "#ffd9a0"]], float: { motif: "fleur", colors: ["#ffb3c7", "#ffd0a8"], fg2: "#fff3bf" } },
  meduse: { face: [65, 30], shine: [[58, 68], [14, 50], [55, 10], [42, 37]], float: { motif: "braise", colors: ["#9be37a", "#e0c060"], up: true } },
  hebe: { face: [41, 20], shine: [[61, 63], [86, 46], [65, 80]], glow: [[65, 54, 18, "#ffe27a"]], float: { motif: "fleur", colors: ["#ffffff", "#ffc2dd"], fg2: "#ffd43b" } },
  ilithyie: { face: [50, 32], shine: [[16, 64], [42, 11], [64, 57]], glow: [[10, 20, 40, "#fff0c0"]], float: { motif: "feuille", colors: ["#8fbf5a", "#c8dc8a"] } },
  hesperides: { face: [50, 36], zoom: 1.16, shine: [[71, 12], [83, 8], [35, 41], [54, 60]], float: { motif: "feuille", colors: ["#ffd43b", "#8fbf3a"] } },
  amphitrite: { face: [49, 17], shine: [[43, 8], [35, 36], [60, 75], [50, 90]], float: { motif: "bulle", colors: ["#d8f4ff"], up: true } },
  selene: { face: [73, 23], shine: [[78, 19], [41, 39], [72, 43], [55, 67], [57, 45]], glow: [[14, 10, 26, "#eaf2ff"]], float: { motif: "etoile", colors: ["#ffffff", "#cfe0ff"] } },
  selene2: { face: [43, 14], zoom: 1.12, shine: [[46, 12], [33, 37]], glow: [[11, 7, 20, "#eaf2ff"], [82, 54, 12, "#ffffff"]], float: { motif: "etoile", colors: ["#ffffff", "#cfe0ff"] } },
  achille: { face: [55, 16], shine: [[10, 7], [43, 31], [48, 40], [81, 61]], float: { motif: "etoile", colors: ["#ffd43b", "#fff3bf"] } },
  graces: { face: [51, 14], zoom: 1.12, shine: [[54, 23], [30, 21], [82, 24], [65, 32]], float: { motif: "fleur", colors: ["#ff9ab5", "#ffe08a", "#ffffff"], fg2: "#ffb340" } },
  andromede: { face: [45, 24], shine: [[56, 9], [58, 33], [67, 46], [52, 73], [83, 58], [8, 54]], float: { motif: "etoile", colors: ["#fff3bf", "#ffffff"] } },
  hector: { face: [47, 19], shine: [[30, 38], [51, 53], [51, 83], [72, 65]], float: { motif: "braise", colors: ["#ffb347", "#ffe066"], up: true } },
  ulysse: { face: [48, 26], shine: [[70, 44], [48, 81], [8, 66]], float: { motif: "rameau", colors: ["#8fbf5a", "#c8dc8a"] } },
  asclepios: { face: [60, 26], shine: [[36, 42], [15, 2], [16, 89]], float: { motif: "feuille", colors: ["#7fae4a", "#b9a0e0"] } },
  atlas: { face: [56, 22], zoom: 1.16, shine: [[59, 14], [40, 33], [55, 56], [7, 7]], float: { motif: "bulle", colors: ["#d8f4ff"], up: true } },
  asterios: { face: [46, 15], shine: [[44, 3], [62, 36], [57, 75], [94, 8], [33, 75]], glow: [[99, 47, 22, "#ffd98a"]], float: { motif: "etoile", colors: ["#ffe066", "#ffffff"] } },
  boree: { face: [60, 13], shine: [[42, 26], [66, 53], [20, 60]], float: { motif: "braise", colors: ["#ffffff", "#dcecff"] } },
  persee: { face: [54, 22], shine: [[43, 57], [26, 59], [74, 67]], glow: [[98, 40, 26, "#ffe0a0"]], float: { motif: "aile", colors: ["#ffffff"] } },
  thesee: { face: [30, 17], zoom: 1.12, shine: [[17, 31], [22, 63], [33, 8]], glow: [[74, 33, 7, "#ff3030"], [85, 34, 7, "#ff3030"]], float: { motif: "braise", colors: ["#ffe0a0", "#ffc46b"], up: true } },
};

const vi_still = window.matchMedia("(prefers-reduced-motion: reduce)");

// balise du portrait, à animer ensuite avec vivant_start
// key : une autre image du même dieu (EXTRA_PORTRAITS dans data.js)
function vivant_html(god, key = god.id) {
  const { face: [x, y], zoom } = LIVING[key] || { face: [50, 30] };
  return `<div class="living" data-god="${key}" style="--fx:${x}%;--fy:${y}%${zoom ? `;--zoom:${zoom}` : ""};--delay:-${(key.charCodeAt(1) * 7) % 18}s">
    <img src="${galleryPortrait(key)}" alt="${god.name}"><canvas aria-hidden="true"></canvas></div>`;
}

// petite image d'une forme, avec une ombre pour rester lisible sur le ciel
const vi_sprites = {};
function vi_sprite(motif, color, fg2) {
  const key = motif + color;
  if (vi_sprites[key]) return vi_sprites[key];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 96;
  const c = canvas.getContext("2d");
  c.translate(48, 48);
  if (motif === "braise") {
    const halo = c.createRadialGradient(0, 0, 2, 0, 0, 40);
    halo.addColorStop(0, "#ffffff");
    halo.addColorStop(0.28, color);
    halo.addColorStop(1, color + "00");
    c.fillStyle = halo;
    c.fillRect(-48, -48, 96, 96);
  } else {
    c.scale(0.8, 0.8);
    c.shadowColor = "rgba(30, 20, 60, 0.55)";
    c.shadowBlur = 7;
    MOTIFS[motif](c, { bg: "#ffffff", fg: color, fg2: fg2 || color }, 0);
  }
  return (vi_sprites[key] = canvas);
}

function vi_scene(el) {
  const look = LIVING[el.dataset.god];
  const canvas = el.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const pieces = [];
  const rand = (a, b) => a + Math.random() * (b - a);
  const { float } = look;
  const ember = float.motif === "braise";
  let w = 0;
  let h = 0;

  function resize() {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    w = canvas.width = Math.round(el.clientWidth * ratio);
    h = canvas.height = Math.round(el.clientHeight * ratio);
  }

  // burst : feu d'artifice parti du centre, quand l'enfant touche le portrait
  function add(burst, age) {
    const from = burst ? [50, 45, 8] : float.from;
    const angle = rand(0, Math.PI * 2);
    const speed = rand(18, 50);
    const life = burst ? rand(1.3, 2.2) : rand(5, 8);
    const piece = {
      x: from ? from[0] + rand(-from[2], from[2]) : rand(4, 96),
      y: from ? from[1] + rand(-4, 4) : float.up ? rand(55, 104) : rand(-8, 35),
      vx: burst ? Math.cos(angle) * speed : rand(-1.5, 1.5),
      vy: burst ? Math.sin(angle) * speed : (float.up ? -1 : 1) * rand(5, 10),
      size: (ember ? rand(4, 8) : rand(8, 12)) * (burst ? 1.4 : 1),
      sway: rand(1, 3), phase: rand(0, 6), turn: ember ? 0 : rand(-0.5, 0.5),
      sprite: vi_sprite(float.motif, float.colors[(Math.random() * float.colors.length) | 0], float.fg2),
      life, age: (age || 0) * life, burst,
    };
    if (!burst) {
      piece.x += piece.vx * piece.age;
      piece.y += piece.vy * piece.age;
    }
    pieces.push(piece);
  }

  const count = ember ? 11 : 6;
  for (let k = 0; k < count; k++) add(false, Math.random());

  function draw(t, dt) {
    if (!w) resize();
    ctx.clearRect(0, 0, w, h);
    const px = w / 100;
    const py = h / 100;

    ctx.globalCompositeOperation = "lighter";
    (look.glow || []).forEach(([x, y, r, color], k) => {
      // flamme : vacille doucement ; foudre : s'illumine puis s'éteint lentement
      const beat = look.flash
        ? Math.pow(Math.max(0, Math.sin(t * 1.1 - k * 0.25)), 6)
        : 0.62 + 0.2 * Math.sin(t * 2.3 + k * 2) + 0.12 * Math.sin(t * 5.1 + k);
      const radius = r * px * (0.85 + 0.2 * beat);
      const halo = ctx.createRadialGradient(x * px, y * py, 0, x * px, y * py, radius);
      halo.addColorStop(0, color);
      halo.addColorStop(1, color + "00");
      ctx.globalAlpha = beat * (look.flash ? 0.8 : 0.5);
      ctx.fillStyle = halo;
      ctx.fillRect(x * px - radius, y * py - radius, radius * 2, radius * 2);
    });
    ctx.globalCompositeOperation = "source-over";

    for (let k = pieces.length - 1; k >= 0; k--) {
      const p = pieces[k];
      p.age += dt;
      if (p.age > p.life) {
        pieces.splice(k, 1);
        if (!p.burst) add(false);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.burst) {
        p.vx *= 1 - 1.2 * dt;
        p.vy = p.vy * (1 - 1.2 * dt) + 14 * dt;
      }
      const q = p.age / p.life;
      ctx.save();
      ctx.globalAlpha = Math.min(1, q * 5, (1 - q) * 3) * 0.95;
      ctx.translate((p.x + Math.sin(t * 1.3 + p.phase) * p.sway) * px, p.y * py);
      ctx.rotate(Math.sin(t + p.phase) * p.turn);
      const s = p.size * px * (p.burst ? 1 : 1.2);
      ctx.drawImage(p.sprite, -s / 2, -s / 2, s, s);
      ctx.restore();
    }

    // éclats : chacun brille à son tour
    look.shine.forEach(([x, y], k) => {
      const beat = Math.sin(t * 1.5 + k * 2.4);
      if (beat < 0.35) return;
      const glow = (beat - 0.35) / 0.65;
      const r = (3 + 5 * glow) * px;
      ctx.save();
      ctx.translate(x * px, y * py);
      ctx.rotate(t * 0.25 + k);
      ctx.globalAlpha = glow;
      ctx.shadowColor = "#ffe27a";
      ctx.shadowBlur = 6 * px;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      for (let n = 0; n < 8; n++) {
        const a = (Math.PI / 4) * n;
        const q = n % 2 ? r * 0.18 : r;
        ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q);
      }
      ctx.fill();
      ctx.restore();
    });
  }

  return {
    el, draw, resize, visible: false,
    burst: () => {
      for (let k = 0; k < 26; k++) add(true);
    },
  };
}

// Anime tous les portraits d'un écran ; s'arrête seul quand l'écran change.
function vivant_start(container) {
  const scenes = [...container.querySelectorAll(".living")].filter((el) => LIVING[el.dataset.god]).map(vi_scene);
  if (!scenes.length || vi_still.matches || !window.IntersectionObserver) return scenes;
  const watcher = new IntersectionObserver((entries) => entries.forEach((entry) => {
    const scene = scenes.find((s) => s.el === entry.target);
    scene.visible = entry.isIntersecting;
    scene.el.classList.toggle("is-live", entry.isIntersecting);
  }), { rootMargin: "40px" });
  scenes.forEach((scene) => watcher.observe(scene.el));
  const onResize = () => scenes.forEach((scene) => scene.resize());
  window.addEventListener("resize", onResize);

  let last = 0;
  const tick = (now) => {
    if (!container.isConnected || !scenes[0].el.isConnected) {
      watcher.disconnect();
      window.removeEventListener("resize", onResize);
      return;
    }
    requestAnimationFrame(tick);
    if (now - last < 32) return; // 30 images par seconde suffisent
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    scenes.forEach((scene) => scene.visible && scene.draw(now / 1000, dt));
  };
  requestAnimationFrame(tick);
  return scenes;
}
