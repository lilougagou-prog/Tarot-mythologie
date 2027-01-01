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
  zeus: { face: [60, 16], shine: [[33, 46], [81, 47], [61, 54], [60, 97]], glow: [[14, 27, 30, "#fff6b0"], [30, 80, 24, "#fff6b0"]], flash: true, float: { motif: "braise", colors: ["#fff3a0", "#ffffff"], up: true, from: [20, 55, 16] } },
  hera: { face: [60, 19], shine: [[15, 19], [44, 3], [75, 46], [61, 52], [63, 85]], float: { motif: "plumePaon", colors: ["#2fb78f"], fg2: "#1c2f9c" } },
  poseidon: { face: [63, 19], shine: [[77, 42], [23, 5], [9, 8]], float: { motif: "bulle", colors: ["#d8f4ff"], up: true } },
  demeter: { face: [53, 24], shine: [[51, 12], [90, 32], [83, 46], [5, 61], [48, 54]], float: { motif: "epi", colors: ["#f2b824"] } },
  athena: { face: [55, 21], shine: [[63, 11], [12, 20], [60, 93], [69, 48], [25, 49]], float: { motif: "rameau", colors: ["#7fa63a"] } },
  apollon: { face: [60, 15], shine: [[65, 39], [90, 39], [86, 29], [72, 75], [50, 51], [30, 79]], glow: [[74, 56, 34, "#ffe28a"]], float: { motif: "note", colors: ["#ffffff", "#ffd43b"], up: true } },
  artemis: { face: [47, 24], shine: [[39, 47], [10, 5], [58, 86]], float: { motif: "feuille", colors: ["#6fae2c", "#a3c948"] } },
  ares: { face: [50, 22], shine: [[16, 12], [88, 90], [72, 70], [57, 11], [36, 50]], float: { motif: "braise", colors: ["#ffb347", "#ff6b35"], up: true } },
  aphrodite: { face: [47, 22], shine: [[68, 12], [42, 92], [50, 54]], float: { motif: "coeur", colors: ["#ff7eb6", "#ffb3d1"], up: true } },
  hephaistos: { face: [48, 32], shine: [[52, 28], [22, 77], [60, 77]], glow: [[90, 62, 36, "#ff8a2a"], [97, 92, 28, "#ff6a1a"]], float: { motif: "braise", colors: ["#ffb347", "#ff7a1a"], up: true, from: [86, 88, 20] } },
  hestia: { face: [57, 22], shine: [[27, 44], [63, 82]], glow: [[62, 68, 32, "#ffc04a"]], float: { motif: "braise", colors: ["#ffd27a", "#ff9a3c"], up: true, from: [62, 64, 9] } },
  hermes: { face: [60, 21], shine: [[12, 17], [65, 9], [67, 50], [17, 28], [30, 50]], float: { motif: "aile", colors: ["#ffffff"] } },
  dionysos: { face: [50, 22], shine: [[25, 67], [24, 49], [34, 65], [68, 39]], float: { motif: "vigne", colors: ["#6fae2c", "#8e35a8"] } },
  hades: { face: [62, 45], shine: [[60, 12], [83, 25], [38, 80], [10, 40]], glow: [[60, 20, 36, "#8f7bff"]], float: { motif: "braise", colors: ["#b3a4ff", "#7f6bff"], up: true } },
  persephone: { face: [63, 42], shine: [[28, 75], [63, 82], [42, 50]], float: { motif: "fleur", colors: ["#ffffff", "#ffc2dd"], fg2: "#ffd43b" } },
  heracles: { face: [57, 40], shine: [[28, 65]], float: { motif: "etoile", colors: ["#ffd43b", "#fff3bf"] } },
  pan: { face: [52, 42], shine: [[53, 62], [70, 62]], float: { motif: "note", colors: ["#ffffff", "#ffe066"], up: true } },
  circe: { face: [52, 25], shine: [[53, 7], [48, 56], [42, 82], [7, 21]], glow: [[67, 86, 30, "#ffe066"], [76, 68, 22, "#d9ffb0"]], float: { motif: "etoile", colors: ["#ffe066", "#e0b0ff"], up: true, from: [68, 78, 16] } },
  hygie: { face: [57, 27], shine: [[30, 46], [65, 46], [50, 69], [18, 67]], float: { motif: "feuille", colors: ["#4fa83d", "#9fd356"] } },
  hecate: { face: [49, 34], zoom: 1.13, shine: [[20, 8], [78, 8], [49, 55], [49, 20]], glow: [[49, 7, 20, "#fffbe0"], [8, 28, 24, "#ffb340"], [93, 33, 24, "#ffb340"]], float: { motif: "etoile", colors: ["#ffffff", "#ffe9a8"] } },
  iris: { face: [57, 27], shine: [[17, 32], [45, 56], [78, 65], [62, 84], [50, 11]], float: { motif: "braise", colors: ["#ff6b6b", "#ffb347", "#ffe066", "#69db7c", "#4dabf7", "#b197fc"], up: true } },
};

const vi_still = window.matchMedia("(prefers-reduced-motion: reduce)");

// balise du portrait, à animer ensuite avec vivant_start
function vivant_html(god) {
  const { face: [x, y], zoom } = LIVING[god.id] || { face: [50, 30] };
  return `<div class="living" data-god="${god.id}" style="--fx:${x}%;--fy:${y}%${zoom ? `;--zoom:${zoom}` : ""};--delay:-${(god.id.charCodeAt(1) * 7) % 18}s">
    <img src="${PORTRAIT_IMAGES[god.id]}" alt="${god.name}"><canvas aria-hidden="true"></canvas></div>`;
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
