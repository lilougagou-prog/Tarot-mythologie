// ============================================================================
// Mini Olympe — mini-jeu Coloriage
// Chaque dessin au trait est découpé en zones (zones.js), puis colorié sur un
// canvas avec des couleurs, motifs, dégradés, paillettes et relief
// (peintures.js). Les dieux sans illustration utilisent leur emblème vectoriel
// (icons.js), transformé en image et colorié par le même moteur.
// Ajouter une illustration : déposer le PNG dans assets/coloriage/ et ajouter
// une entrée dans COLORING_IMAGES ci-dessous. Pour qu'elle ait aussi ses
// « Grandes zones », lui ajouter une entrée dans groupes.js.
// ============================================================================

const COLORING_IMAGES = {
  zeus: "assets/coloriage/zeus.png",
  hera: "assets/coloriage/hera.png",
  athena: "assets/coloriage/athena.png",
  apollon: "assets/coloriage/apollon.png",
  artemis: "assets/coloriage/artemis.png",
  aphrodite: "assets/coloriage/aphrodite.png",
  demeter: "assets/coloriage/demeter.png",
  dionysos: "assets/coloriage/dionysos.png",
  hephaistos: "assets/coloriage/hephaistos.png",
  hestia: "assets/coloriage/hestia.png",
  poseidon: "assets/coloriage/poseidon.png",
  hades: "assets/coloriage/hades.png",
  hermes: "assets/coloriage/hermes.png",
  circe: "assets/coloriage/circe.png",
  hygie: "assets/coloriage/hygie.png",
  hecate: "assets/coloriage/hecate.png",
  iris: "assets/coloriage/iris.png",
};

// Coutures invisibles, pour les rares dessins où un contour reste franchement
// ouvert (les petits trous, eux, sont refermés tout seuls par zones.js).
// Segments [x1, y1, x2, y2] en pixels de l'image d'origine.
const COLORING_SEAMS = {
  zeus: [[406, 1052, 469, 1045]], // bas de la tunique / nuage
  hephaistos: [
    [668, 406, 656, 408], // montagne / marteau
    [629, 530, 639, 570], // marteau / colline
    [598, 592, 538, 584], // colline / manche du marteau
    [276, 276, 280, 290], // bretelle / poitrine
  ],
  hera: [
    [350, 105, 345, 111], // diadème / cheveux
    [687, 926, 708, 926], // paon : corps / deuxième patte
  ],
  hestia: [[449, 162, 455, 161]], // mèche devant l'oreille / joue
  artemis: [[377, 197, 385, 199]], // mèche / joue
  hecate: [
    [132, 167, 135, 174], // contour de la grande flamme
    [64, 309, 68, 319],
    [59, 408, 51, 413],
  ],
};

// largeur de travail max du canvas (px) : la définition native des dessins
const COL_CANVAS_MAX_WIDTH = 1000;
// luminosité à partir de laquelle le papier est considéré comme blanc pur
const COL_PAPER_WHITE = 245;
// en glissant le doigt depuis un petit détail, on ne colorie que des zones
// plus petites que cette part du dessin (le ciel ne se remplit pas par erreur)
const COL_DRAG_MAX_SHARE = 0.012;

// part du dessin à colorier pour que ce soit « fini »
const COL_DONE_SHARE = 0.7;

// Enregistre/partage un <canvas> en PNG. Sur téléphone (partage de fichiers
// pris en charge), ouvre la feuille de partage native — l'enfant peut choisir
// « Enregistrer l'image »/« Photos ». Sinon, retombe sur un téléchargement
// classique (bureau, ou navigateurs sans Web Share).
function col_downloadCanvas(canvas, filename) {
  canvas.toBlob(async (blob) => {
    if (!blob) return;
    const file = new File([blob], filename, { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: filename });
        return;
      } catch (e) {
        // partage annulé ou indisponible : on retombe sur le téléchargement
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }, "image/png");
}

// Seuls les dieux qui ont une illustration sont proposés, par ordre alphabétique.
function coloringGods() {
  return GODS.filter((g) => COLORING_IMAGES[g.id]).sort((a, b) => a.name.localeCompare(b.name, "fr"));
}

function renderColoriagePicker(container) {
  const p = loadProgress();
  const intro = document.createElement("p");
  intro.className = "screen-intro";
  intro.textContent = "Choisis un dieu ou une déesse à colorier !";
  container.appendChild(intro);

  const galleryLink = document.createElement("a");
  galleryLink.className = "oeuvres-link";
  galleryLink.href = "#/mes-dessins";
  galleryLink.innerHTML = `<span>🖼️ Ma galerie</span><span class="oeuvres-count"></span>`;
  container.appendChild(galleryLink);
  oeuvres_list().then((list) => {
    if (list.length) galleryLink.querySelector(".oeuvres-count").textContent = `${list.length} dessin${list.length > 1 ? "s" : ""}`;
  }).catch(() => {});

  const grid = document.createElement("div");
  grid.className = "god-grid";
  coloringGods().forEach((g) => {
    const done = p.coloriage.includes(g.id);
    const saved = loadDrawing(g.id);
    const illustration = (saved && saved.thumb) || COLORING_IMAGES[g.id];
    const badge = illustration
      ? `<div class="god-card-badge god-card-portrait god-card-lineart"><img src="${illustration}" alt=""></div>`
      : `<div class="god-card-badge">${renderSymbolBadge(g.symbol)}</div>`;
    const card = document.createElement("a");
    card.href = `#/coloriage/${g.id}`;
    card.className = "god-card";
    card.style.setProperty("--god-color", g.color);
    card.innerHTML = `
      ${badge}
      <div class="god-card-name">${g.name}</div>
      <div class="god-card-title">${g.title}</div>
      ${done ? '<div class="god-card-found" title="Colorié">🎨</div>' : ""}
    `;
    grid.appendChild(card);
  });
  container.appendChild(grid);
}

function renderColoriageGame(container, godId) {
  const god = getGod(godId);
  if (!god || !COLORING_IMAGES[god.id]) {
    container.innerHTML = `<p class="empty-msg">Ce coloriage n'existe pas encore.</p>`;
    return;
  }
  renderColoriageCanvasGame(container, god);
}

// empreinte courte d'un texte (pour reconnaître deux coloriages identiques)
function col_hash(text) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = (Math.imul(h, 33) ^ text.charCodeAt(i)) >>> 0;
  return `${h.toString(36)}-${text.length}`;
}

// --- emblème vectoriel -> images ------------------------------------------
// Renvoie le dessin au trait, et une carte où chaque région a sa propre couleur
// (pour retrouver les « Grandes zones »).
function col_emblemImages(god) {
  const { svg, regionIds } = buildColoringPage(god);
  const build = (regionStyle) => {
    const holder = document.createElement("div");
    holder.innerHTML = svg;
    const el = holder.firstElementChild;
    el.setAttribute("width", "850");
    el.setAttribute("height", "850");
    el.querySelectorAll("[data-region]").forEach(regionStyle);
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(el));
  };
  return {
    lines: build((region) => {
      region.setAttribute("fill", "#ffffff");
      region.setAttribute("stroke", "#2b2b2b");
      region.setAttribute("stroke-width", "3");
    }),
    regions: build((region) => {
      // un niveau de rouge par région
      region.setAttribute("fill", `rgb(${(regionIds.indexOf(region.getAttribute("data-region")) + 1) * 12},0,0)`);
    }),
  };
}

function col_loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// --- coquille -------------------------------------------------------------
// Le premier écran contient tout : dessin + boîte à peintures (styles.css,
// « .coloring-first »). Annuler et Enregistrer sont dans la barre du haut.
// « Tout effacer » est volontairement à part, plus bas, en rouge.
function col_buildShell(container, god) {
  const topbar = document.querySelector(".topbar");
  const actions = document.createElement("div");
  actions.className = "coloring-actions";
  actions.innerHTML = `
    <button type="button" class="icon-btn" id="col-undo" aria-label="Annuler le dernier coloriage" disabled>
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5 4 10l5 5"/><path d="M4.5 10H14a5.5 5.5 0 0 1 0 11h-3"/></svg>
    </button>
    <button type="button" class="icon-btn" id="col-archive" aria-label="Ranger dans ma galerie">🖼️</button>
    <button type="button" class="icon-btn" id="col-save" aria-label="Enregistrer le dessin">💾</button>
  `;
  topbar.appendChild(actions);
  document.body.classList.add("is-coloring");
  window.__cleanupScreen = () => {
    actions.remove();
    document.body.classList.remove("is-coloring");
  };

  const wrap = document.createElement("section");
  wrap.className = "coloriage-screen";
  wrap.innerHTML = `
    <div class="coloring-first">
      <div class="coloring-area">
        <p class="coloring-loading" id="col-loading">Chargement du dessin…</p>
        <div class="coloring-stage" id="col-stage" hidden>
          <div class="coloring-sheet" id="col-sheet">
            <canvas class="coloring-canvas" id="col-canvas"></canvas>
            <canvas class="coloring-overlay" id="col-stamps" aria-hidden="true"></canvas>
            <canvas class="coloring-overlay" id="col-sparkles" aria-hidden="true"></canvas>
          </div>
        </div>
        <button type="button" class="coloring-unzoom" id="col-unzoom" hidden>🔍 Tout voir</button>
        <div class="coloriage-done-msg" id="col-done" role="status" hidden>🎉 Bravo, tu as colorié ${god.name} ! 🎉</div>
        <div class="coloriage-done-msg coloring-hint" id="col-hint" role="status" hidden></div>
      </div>
      <div class="paint-dock">
        <div class="paint-tabs" role="group" aria-label="Sorte de peinture">
          <button type="button" data-tab="flat" aria-pressed="true">Couleurs</button>
          <button type="button" data-tab="pattern" aria-pressed="false">Motifs</button>
          <button type="button" data-tab="gradient" aria-pressed="false">Dégradés</button>
          <button type="button" data-tab="stamp" aria-pressed="false">Tampons</button>
          ${MAKEUP_GODS.includes(god.id) ? '<button type="button" class="paint-tab-icon" data-tab="makeup" aria-pressed="false" aria-label="Maquillage">💄</button>' : ""}
        </div>
        <div class="color-palette" role="group" aria-label="Peintures"></div>
        <p class="makeup-help">Retouche une couleur pour l'enlever</p>
        <div class="paint-options">
          <div class="coloring-switch stamp-sizes" role="group" aria-label="Taille du tampon">
            <button type="button" data-size="petit" aria-pressed="false">Petit</button>
            <button type="button" data-size="moyen" aria-pressed="true">Moyen</button>
            <button type="button" data-size="grand" aria-pressed="false">Grand</button>
          </div>
          <div class="coloring-switch" role="group" aria-label="Façon de colorier">
            <button type="button" data-mode="whole" aria-pressed="true">Grandes zones</button>
            <button type="button" data-mode="detail" aria-pressed="false">Détails</button>
          </div>
          <button type="button" class="paint-effect" id="col-glitter" aria-label="Paillettes" aria-pressed="false">✨</button>
          <button type="button" class="paint-effect" id="col-relief" aria-label="Relief" aria-pressed="true">🫧</button>
        </div>
      </div>
    </div>
    <button type="button" class="btn coloring-erase" id="col-clear">🗑️ Tout effacer</button>
  `;
  container.appendChild(wrap);
  return { wrap, undoBtn: actions.querySelector("#col-undo"), saveBtn: actions.querySelector("#col-save"), archiveBtn: actions.querySelector("#col-archive") };
}

// Affiche les familles de peintures, les tampons et le maquillage ; onSelect reçoit la peinture choisie.
function col_buildPalette(wrap, god, onSelect) {
  const paletteEl = wrap.querySelector(".color-palette");
  const tabs = wrap.querySelectorAll(".paint-tabs button");
  const families = { flat: FLAT_PAINTS, pattern: godPatterns(god.id), gradient: GRADIENT_PAINTS, stamp: godStamps(god.id) };
  let selected = FLAT_PAINTS[0];

  const select = (paint) => {
    selected = paint;
    paletteEl.querySelectorAll(".color-swatch").forEach((sw) => {
      const on = sw.dataset.paint === paint.id;
      sw.classList.toggle("selected", on);
      sw.setAttribute("aria-pressed", String(on));
    });
    onSelect(paint);
  };
  const show = (family) => {
    tabs.forEach((t) => t.setAttribute("aria-pressed", String(t.dataset.tab === family)));
    paletteEl.dataset.family = family;
    wrap.querySelector(".paint-dock").dataset.family = family;
    paletteEl.innerHTML = "";
    if (family === "makeup") {
      onSelect({ id: "maquillage", kind: "makeup", panel: paletteEl });
      return;
    }
    families[family].forEach((paint) => {
      const sw = document.createElement("button");
      sw.type = "button";
      sw.className = "color-swatch";
      sw.dataset.paint = paint.id;
      sw.setAttribute("aria-label", paint.name);
      paintSwatchStyle(sw, paint);
      sw.addEventListener("click", () => select(paint));
      paletteEl.appendChild(sw);
    });
    paletteEl.scrollLeft = 0;
    select(families[family].find((paint) => paint.id === selected.id) || families[family][0]);
  };
  tabs.forEach((t) => t.addEventListener("click", () => show(t.dataset.tab)));
  show("flat");
}

// --- le jeu ----------------------------------------------------------------
// Image affichée = peinture de la zone × relief × encre du trait. La couleur
// passe sous le trait, qui garde ses dégradés : ni liseré blanc, ni escalier.
function renderColoriageCanvasGame(container, god) {
  let paint = FLAT_PAINTS[0];
  let glitterOn = false;
  let reliefOn = true;
  let wholeMode = true; // « Grandes zones » (true) ou « Détails » (false)
  let celebrated = false;
  let ctx, width, height, zones, ink, relief, softRelief, frame, edges;
  let colors; // couleur RVB de chaque pixel, avant relief et encre
  let fills = []; // remplissage de chaque zone { paint, box, glitter, key }, ou null
  let eyes = new Set(); // zones des yeux, blanches en « Grandes zones »
  let groupOf; // zone -> zones à colorier avec elle (groupes.js)
  let materialOf; // matière de chaque zone (MATERIALS dans peintures.js)
  let isSkin; // zones de peau, à maquiller (visages.js)
  let makeup; // > 0 joues, < 0 lèvres (visages.js)
  let eyeshadow; // paupières (visages.js)
  let dirty; // zones à redessiner au prochain affichage
  let stamps = []; // tampons posés ; le tableau est remplacé, jamais modifié
  let stampSize = "moyen";
  // maquillage choisi : { yeux, levres } -> id d'option, ou null si enlevé.
  // Une clé absente = jamais touchée : rosé discret, visible avec la peau et le relief.
  let makeupChoice = {};
  let history = []; // un élément par geste : { zones: [[zone, remplissage précédent], ...], stamps, makeup : l'état d'avant }
  let stroke = null; // geste en cours
  let renderQueued = false;

  const { wrap, undoBtn, saveBtn, archiveBtn } = col_buildShell(container, god);
  const onTool = (chosen) => {
    const before = paint.kind;
    paint = chosen;
    if (chosen.kind === "makeup") {
      showMakeupPanel(chosen.panel);
      if (before !== "makeup") lookAtFace();
    } else if (before === "makeup") setView(1, 0, 0);
  };

  const canvas = wrap.querySelector("#col-canvas");
  const loadingEl = wrap.querySelector("#col-loading");
  const doneEl = wrap.querySelector("#col-done");
  const hintEl = wrap.querySelector("#col-hint");
  const stampsCanvas = wrap.querySelector("#col-stamps");
  const sparkles = col_createSparkles(wrap.querySelector("#col-sparkles"));

  const modeBtns = wrap.querySelectorAll("[data-mode]");
  modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      wholeMode = btn.dataset.mode === "whole";
      modeBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    });
  });
  const sizeBtns = wrap.querySelectorAll("[data-size]");
  sizeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      stampSize = btn.dataset.size;
      sizeBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    });
  });
  wrap.querySelector("#col-glitter").addEventListener("click", (ev) => {
    glitterOn = !glitterOn;
    ev.currentTarget.setAttribute("aria-pressed", String(glitterOn));
  });
  wrap.querySelector("#col-relief").addEventListener("click", (ev) => {
    reliefOn = !reliefOn;
    ev.currentTarget.setAttribute("aria-pressed", String(reliefOn));
    if (!zones) return;
    fills.forEach((fill, z) => fill && (dirty[z] = 1));
    queueRender();
  });

  const emblem = COLORING_IMAGES[god.id] ? null : col_emblemImages(god);
  Promise.all([col_loadImage(emblem ? emblem.lines : COLORING_IMAGES[god.id]), emblem && col_loadImage(emblem.regions)])
    .then(([img, regionImg]) => start(img, regionImg))
    .catch(() => {
      loadingEl.textContent = "Impossible de charger le dessin. Réessaie plus tard.";
    });

  function start(img, regionImg) {
    const scale = Math.min(1, COL_CANVAS_MAX_WIDTH / img.naturalWidth);
    width = Math.round(img.naturalWidth * scale);
    height = Math.round(img.naturalHeight * scale);
    canvas.width = width;
    canvas.height = height;
    ctx = canvas.getContext("2d", { willReadFrequently: true });
    const readImage = (source) => {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(source, 0, 0, width, height);
      return ctx.getImageData(0, 0, width, height);
    };
    const regionMap = regionImg && readImage(regionImg).data;
    frame = readImage(img);

    const size = width * height;
    const luma = new Uint8Array(size);
    ink = new Float32Array(size);
    for (let i = 0, o = 0; i < size; i++, o += 4) {
      luma[i] = frame.data[o] * 0.299 + frame.data[o + 1] * 0.587 + frame.data[o + 2] * 0.114;
    }
    (COLORING_CURVES[god.id] || []).forEach((curve) => {
      zones_drawCurve(luma, width, height, curve.map((v) => v * scale), 2.6 * scale);
    });
    for (let i = 0; i < size; i++) ink[i] = Math.min(1, luma[i] / COL_PAPER_WHITE);
    relief = buildRelief(luma, width, height, 30, 4);
    softRelief = buildRelief(luma, width, height, 46, 9);
    (COLORING_SEAMS[god.id] || []).forEach((seam) => drawSeam(luma, seam.map((v) => v * scale)));

    zones = zones_build(luma, width, height);
    // découpes à la main : les nouvelles zones sont numérotées à la suite
    const cuts = Object.entries(COLORING_CUTS[god.id] || {}).flatMap(([name, list]) => list.map((polygon) => ({ name, polygon })));
    const firstCut = zones.count;
    zones = zones_cut(zones, cuts.map((cut) => cut.polygon.map((v) => v * scale)), width, height);
    const cutNames = new Map(cuts.map((cut, k) => [firstCut + k, cut.name]));
    eyes = new Set([...cutNames.keys()].filter((z) => cutNames.get(z).startsWith("yeux")));
    fills = new Array(zones.count).fill(null);
    colors = new Uint8ClampedArray(size * 3).fill(255);
    dirty = new Uint8Array(zones.count).fill(1);
    materialOf = new Array(zones.count).fill(MATERIALS.objet);
    isSkin = new Uint8Array(zones.count);
    makeup = buildMakeup(COLORING_FACES[god.id], scale, width, height);
    eyeshadow = buildEyeshadow(MAKEUP_GODS.includes(god.id) ? (COLORING_CUTS[god.id] || {}).yeux || [] : [], scale, width, height);
    edges = findEdges();
    groupOf = regionMap ? buildRegionGroups(regionMap) : buildGroups(scale, cutNames);
    sparkles.resize(width, height);
    stampsCanvas.width = width;
    stampsCanvas.height = height;
    restoreDrawing();
    renderQueued = true;
    flushRender();
    loadingEl.hidden = true;
    const stage = wrap.querySelector("#col-stage");
    stage.style.setProperty("--ratio", width / height);
    stage.hidden = false;
    if (firstTime("miniolympe_astuce_zoom")) showHint("🔍 Écarte deux doigts pour zoomer");
  }

  let hintTimer = 0;
  function showHint(text) {
    hintEl.textContent = text;
    hintEl.hidden = false;
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => (hintEl.hidden = true), 4500);
  }

  function buildGroups(scale, cutNames) {
    const result = new Array(zones.count);
    Object.entries(COLORING_GROUPS[god.id] || {}).forEach(([name, points]) => {
      const members = new Set();
      for (let k = 0; k < points.length; k += 2) {
        const x = Math.min(width - 1, Math.round(points[k] * scale));
        const y = Math.min(height - 1, Math.round(points[k + 1] * scale));
        members.add(zones.zoneOf[y * width + x]);
      }
      // un point tombé dans une découpe ne compte pas : c'est son nom qui décide
      const list = [...members].filter((z) => !result[z] && !cutNames.has(z));
      cutNames.forEach((cutName, z) => cutName === name && list.push(z));
      // toucher un œil en « Grandes zones » colorie ce qui l'entoure, pas l'œil
      const eyeName = name === "peau" ? "yeux" : `yeux_${name}`;
      eyes.forEach((z) => cutNames.get(z) === eyeName && (result[z] = list));
      list.forEach((z) => {
        result[z] = list;
        materialOf[z] = MATERIALS[GROUP_MATERIALS[name] || "objet"];
        if (name === "peau") isSkin[z] = 1; // pas d'ombre : joues et lèvres rosées
      });
    });
    return result;
  }

  // emblème : une grande zone par région du dessin vectoriel
  function buildRegionGroups(regionMap) {
    const byRegion = new Map();
    for (let z = 0; z < zones.count; z++) {
      const votes = new Map();
      for (let k = zones.start[z]; k < zones.start[z + 1]; k++) {
        const o = zones.pixels[k] * 4;
        const id = regionMap[o + 1] > 20 ? 0 : Math.round(regionMap[o] / 12);
        votes.set(id, (votes.get(id) || 0) + 1);
      }
      const region = [...votes].sort((a, b) => b[1] - a[1])[0][0];
      if (!region) {
        materialOf[z] = null; // papier autour de l'emblème
        continue;
      }
      if (!byRegion.has(region)) byRegion.set(region, []);
      byRegion.get(region).push(z);
    }
    const result = new Array(zones.count);
    byRegion.forEach((list, region) => list.forEach((z) => {
      result[z] = list;
      if (region === 1) materialOf[z] = null; // le fond
    }));
    return result;
  }

  // trace un trait de 3 px dans la carte de découpage seulement (jamais affiché)
  function drawSeam(luma, [x1, y1, x2, y2]) {
    const steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1)) * 2;
    for (let s = 0; s <= steps; s++) {
      const cx = Math.round(x1 + ((x2 - x1) * s) / steps);
      const cy = Math.round(y1 + ((y2 - y1) * s) / steps);
      for (let y = Math.max(0, cy - 1); y <= Math.min(height - 1, cy + 1); y++) {
        for (let x = Math.max(0, cx - 1); x <= Math.min(width - 1, cx + 1); x++) {
          const i = y * width + x;
          luma[i] = Math.min(luma[i], x === cx && y === cy ? 100 : 200);
        }
      }
    }
  }

  // pixels à la frontière de deux zones : leur couleur est un mélange
  function findEdges() {
    const { zoneOf } = zones;
    const list = [];
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const i = y * width + x;
        const z = zoneOf[i];
        if (zoneOf[i - 1] !== z || zoneOf[i + 1] !== z || zoneOf[i - width] !== z || zoneOf[i + width] !== z) {
          list.push(i);
        }
      }
    }
    return Int32Array.from(list);
  }

  // couleur finale d'un pixel : peinture × relief × encre
  function shadePixel(i, r, g, b, material, look) {
    if (look && (makeup[i] || eyeshadow[i])) {
      const m = makeup[i];
      const tint = m > 0 ? look.joues : m < 0 ? look.levres : look.yeux;
      if (tint && tint.rgb) {
        const a = tint.alpha * (m ? Math.abs(m) : eyeshadow[i]);
        r += (tint.rgb[0] - r) * a;
        g += (tint.rgb[1] - g) * a;
        b += (tint.rgb[2] - b) * a;
      } else if (tint && m > 0) {
        // on rosit la couleur de peau choisie, sans la remplacer
        g *= 1 - 0.13 * m;
        b *= 1 - 0.1 * m;
      } else if (tint) {
        r *= 1 + 0.05 * m;
        g *= 1 + 0.27 * m;
        b *= 1 + 0.22 * m;
      }
    }
    const o = i * 4;
    const f = ink[i];
    const v = material ? (material.soft ? softRelief[i] : relief[i]) : 0;
    if (v < 0) {
      // rich : l'ombre accentue la teinte (l'écart avec la composante la plus
      // forte), ce qui donne un ton plus profond de la même couleur, pas un gris
      const d = -v * material.dark;
      const k = d * material.rich;
      const top = Math.max(r, g, b);
      const m = (1 - d) * f;
      r = Math.max(0, r - (top - r) * k) * m;
      g = Math.max(0, g - (top - g) * k) * m;
      b = Math.max(0, b - (top - b) * k) * m;
    } else {
      const w = material ? v * material.light : 0;
      r = (r + (255 - r) * w) * f;
      g = (g + (255 - g) * w) * f;
      b = (b + (255 - b) * w) * f;
    }
    frame.data[o] = r;
    frame.data[o + 1] = g;
    frame.data[o + 2] = b;
    frame.data[o + 3] = 255;
  }

  const shadingOf = (z) => (reliefOn && fills[z] ? materialOf[z] : null);

  // maquillage à appliquer sur cette zone de peau, ou null
  function lookOf(z) {
    if (isSkin[z] !== 1) return null;
    const natural = reliefOn && fills[z] !== null && fills[z].paint.kind === "flat";
    const blush = natural ? MAKEUP_CHOICES.levres.options[0] : null; // le rosé d'origine
    const pick = (kind) => {
      if (!(kind in makeupChoice)) return kind === "levres" ? blush : null;
      const option = MAKEUP_CHOICES[kind].options.find((o) => o.id === makeupChoice[kind]);
      if (option && option.color && !option.rgb) option.rgb = pe_hex(option.color);
      return option || null;
    };
    return { yeux: pick("yeux"), levres: pick("levres"), joues: blush };
  }

  // un seul affichage par image, même si le doigt traverse plusieurs zones
  function queueRender() {
    if (renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(flushRender);
  }

  function flushRender() {
    if (!renderQueued) return;
    renderQueued = false;
    const { zoneOf, start, pixels } = zones;
    const looks = Array.from({ length: zones.count }, (_, z) => (dirty[z] ? null : lookOf(z)));
    for (let z = 0; z < zones.count; z++) {
      if (!dirty[z]) continue;
      const material = shadingOf(z);
      const look = lookOf(z);
      looks[z] = look;
      for (let k = start[z]; k < start[z + 1]; k++) {
        const i = pixels[k];
        shadePixel(i, colors[i * 3], colors[i * 3 + 1], colors[i * 3 + 2], material, look);
      }
    }
    // frontières : mélange des couleurs voisines
    for (let k = 0; k < edges.length; k++) {
      const i = edges[k];
      let touched = false;
      for (let dy = -width; dy <= width && !touched; dy += width) {
        touched = dirty[zoneOf[i + dy - 1]] === 1 || dirty[zoneOf[i + dy]] === 1 || dirty[zoneOf[i + dy + 1]] === 1;
      }
      if (!touched) continue;
      let r = 0;
      let g = 0;
      let b = 0;
      for (let dy = -width; dy <= width; dy += width) {
        for (let n = i + dy - 1; n <= i + dy + 1; n++) {
          r += colors[n * 3];
          g += colors[n * 3 + 1];
          b += colors[n * 3 + 2];
        }
      }
      shadePixel(i, r / 9, g / 9, b / 9, shadingOf(zoneOf[i]), looks[zoneOf[i]]);
    }
    dirty.fill(0);
    ctx.putImageData(frame, 0, 0);
  }

  function setZone(z, fill) {
    fills[z] = fill;
    if (fill) {
      paintPixels(fill.paint, fill.box, fill.glitter, zones.pixels, zones.start[z], zones.start[z + 1], width, colors);
    } else {
      for (let k = zones.start[z]; k < zones.start[z + 1]; k++) colors.fill(255, zones.pixels[k] * 3, zones.pixels[k] * 3 + 3);
    }
    dirty[z] = 1;
    queueRender();
  }

  // --- sauvegarde ------------------------------------------------------------
  // Une zone est repérée par l'un de ses pixels plutôt que par son numéro : un
  // dessin enregistré survit ainsi à une amélioration du découpage.
  function describeDrawing() {
    const groups = new Map(); // remplissage -> pixels repères de ses zones
    fills.forEach((fill, z) => {
      if (!fill) return;
      if (!groups.has(fill)) groups.set(fill, []);
      groups.get(fill).push(zones.pixels[(zones.start[z] + zones.start[z + 1]) >> 1]);
    });
    return {
      width,
      height,
      fills: [...groups].map(([fill, marks]) => ({ paint: fill.paint.id, glitter: fill.glitter, box: fill.box, marks })),
      stamps,
      makeup: makeupChoice,
    };
  }

  const isBlank = () => !stamps.length && !fills.some(Boolean) && !Object.values(makeupChoice).some(Boolean);

  // le dessin complet sur un seul canvas, à la largeur demandée
  function makePicture(targetWidth, withSparkles) {
    flushRender();
    const picture = document.createElement("canvas");
    picture.width = targetWidth;
    picture.height = Math.round((targetWidth * height) / width);
    const c = picture.getContext("2d");
    c.imageSmoothingQuality = "high";
    c.scale(targetWidth / width, targetWidth / width);
    c.drawImage(canvas, 0, 0);
    drawStamps(c, stamps);
    if (withSparkles) sparkles.drawStill(c);
    return picture;
  }

  function storeDrawing() {
    saveDrawing(god.id, isBlank() ? null : { ...describeDrawing(), thumb: makePicture(300, false).toDataURL("image/jpeg", 0.8) });
  }

  // --- maquillage ------------------------------------------------------------
  let makeupPanel = null;

  function setMakeup(next) {
    makeupChoice = next;
    isSkin.forEach((skin, z) => skin && (dirty[z] = 1));
    queueRender();
    updateMakeupPanel();
  }

  function updateMakeupPanel() {
    if (!makeupPanel) return;
    makeupPanel.querySelectorAll("[data-makeup]").forEach((btn) => {
      const on = makeupChoice[btn.dataset.makeup] === btn.dataset.option;
      btn.classList.toggle("selected", on);
      btn.setAttribute("aria-pressed", String(on));
    });
  }

  function showMakeupPanel(panel) {
    makeupPanel = panel;
    panel.innerHTML = Object.entries(MAKEUP_CHOICES).map(([kind, { label, options }]) => `
      <div class="makeup-group" role="group" aria-label="${label}">
        <span class="makeup-label">${label}</span>
        ${options.map((o) => `<button type="button" class="color-swatch" data-makeup="${kind}" data-option="${o.id}" aria-label="${label} : ${o.name}" style="background:${o.swatch || o.color}"></button>`).join("")}
      </div>`).join("");
    panel.querySelectorAll("[data-makeup]").forEach((btn) => btn.addEventListener("click", () => {
      if (!zones) return;
      const { makeup: kind, option } = btn.dataset;
      history.push({ zones: [], stamps, makeup: makeupChoice });
      undoBtn.disabled = false;
      setMakeup({ ...makeupChoice, [kind]: makeupChoice[kind] === option ? null : option });
      storeDrawing();
    }));
    updateMakeupPanel();
  }

  // agrandit le visage, pour voir ce qu'on maquille
  function lookAtFace() {
    const face = COLORING_FACES[god.id];
    if (!zones || !face) return;
    const eyes = COLORING_CUTS[god.id].yeux;
    const points = [...eyes.flat(), ...face.lips];
    const mid = (axis) => {
      const list = points.filter((_, i) => i % 2 === axis);
      return (Math.min(...list) + Math.max(...list)) / 2;
    };
    const zoom = 3.4;
    const toStage = (stageEl.clientWidth / 850) * zoom;
    sheetEl.classList.add("gliding");
    setView(zoom, stageEl.clientWidth / 2 - mid(0) * toStage, stageEl.clientHeight / 2 - mid(1) * toStage);
    setTimeout(() => sheetEl.classList.remove("gliding"), 450);
  }

  function setStamps(next) {
    stamps = next;
    const c = stampsCanvas.getContext("2d");
    c.clearRect(0, 0, width, height);
    drawStamps(c, stamps);
  }

  function restoreDrawing() {
    const saved = loadDrawing(god.id);
    if (!saved || saved.width !== width || saved.height !== height) return;
    const paints = [...FLAT_PAINTS, ...GRADIENT_PAINTS, ...godPatterns(god.id)];
    saved.fills.forEach((item) => {
      const found = paints.find((p) => p.id === item.paint);
      if (!found) return; // peinture retirée depuis
      const list = [...new Set(item.marks.map((i) => zones.zoneOf[i]))];
      const fill = { paint: found, glitter: item.glitter, box: item.box, key: fillKey(found, item.glitter, list) };
      list.forEach((z) => setZone(z, fill));
    });
    setStamps(saved.stamps || []);
    const { yeux, levres } = saved.makeup || {};
    setMakeup({ ...(yeux !== undefined && { yeux }), ...(levres !== undefined && { levres }) });
    updateSparkles();
    celebrated = coloredShare() >= COL_DONE_SHARE; // pas de nouvelle fête au retour
  }

  const fillKey = (p, glitter, list) => `${p.id}|${glitter}|${Math.min(...list)}|${list.length}`;

  const updateSparkles = () => sparkles.update(zones, width, fills);

  function boxOf(list) {
    const box = { x0: width, y0: height, x1: 0, y1: 0 };
    list.forEach((z) => {
      for (let k = zones.start[z]; k < zones.start[z + 1]; k++) {
        const x = zones.pixels[k] % width;
        const y = (zones.pixels[k] / width) | 0;
        if (x < box.x0) box.x0 = x;
        if (x > box.x1) box.x1 = x;
        if (y < box.y0) box.y0 = y;
        if (y > box.y1) box.y1 = y;
      }
    });
    return box;
  }

  const zoneShare = (z) => (zones.start[z + 1] - zones.start[z]) / (width * height);

  function paintAt(x, y) {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const z = zones.zoneOf[y * width + x];
    if (!stroke.started) {
      stroke.started = true;
      stroke.detailsOnly = zoneShare(z) <= COL_DRAG_MAX_SHARE;
    } else if (stroke.detailsOnly && zoneShare(z) > COL_DRAG_MAX_SHARE) {
      return;
    }
    const targets = (wholeMode && groupOf[z]) || [z];
    const key = fillKey(paint, glitterOn, targets);
    if (targets.every((t) => fills[t] && fills[t].key === key)) return;
    const fill = { paint, glitter: glitterOn, key, box: paint.kind === "gradient" ? boxOf(targets) : null };
    targets.forEach((t) => {
      stroke.changes.push([t, fills[t]]);
      setZone(t, fill);
    });
  }

  // « Grandes zones » : un tapotement colorie tout le groupe (robe, peau...).
  // « Détails » : il colorie une seule zone, et en glissant on colorie d'affilée
  // toutes les zones traversées (épis, mèches, feuilles...).
  const pixelFromEvent = (ev) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.floor(((ev.clientX - rect.left) / rect.width) * width),
      y: Math.floor(((ev.clientY - rect.top) / rect.height) * height),
    };
  };

  // --- zoom ------------------------------------------------------------------
  // Le dessin est agrandi en CSS : pixelFromEvent reste juste sans rien changer.
  const MAX_ZOOM = 5;
  const stageEl = wrap.querySelector("#col-stage");
  const sheetEl = wrap.querySelector("#col-sheet");
  const unzoomBtn = wrap.querySelector("#col-unzoom");
  const view = { scale: 1, x: 0, y: 0 };
  const pointers = new Map(); // doigts posés sur le dessin
  let pinch = null; // zoom à deux doigts en cours

  function setView(scale, x, y) {
    const box = { w: stageEl.clientWidth, h: stageEl.clientHeight };
    view.scale = Math.min(MAX_ZOOM, Math.max(1, scale));
    view.x = Math.min(0, Math.max(box.w * (1 - view.scale), x));
    view.y = Math.min(0, Math.max(box.h * (1 - view.scale), y));
    const zoomed = view.scale > 1;
    sheetEl.style.transform = zoomed ? `translate(${view.x}px, ${view.y}px) scale(${view.scale})` : "";
    stageEl.classList.toggle("zoomed", zoomed);
    unzoomBtn.hidden = !zoomed;
  }
  // zoome en gardant sous les doigts le même endroit du dessin
  function zoomAround(anchor, scale, clientX, clientY) {
    const rect = stageEl.getBoundingClientRect();
    const s = Math.min(MAX_ZOOM, Math.max(1, scale));
    setView(s, clientX - rect.left - anchor.x * s, clientY - rect.top - anchor.y * s);
  }
  function anchorAt(clientX, clientY) {
    const rect = stageEl.getBoundingClientRect();
    return { x: (clientX - rect.left - view.x) / view.scale, y: (clientY - rect.top - view.y) / view.scale };
  }
  function pinchState() {
    const [a, b] = [...pointers.values()];
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, distance: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)) };
  }
  unzoomBtn.addEventListener("click", () => setView(1, 0, 0));
  const onResize = () => setView(view.scale, view.x, view.y);
  window.addEventListener("resize", onResize);
  const cleanupShell = window.__cleanupScreen;
  window.__cleanupScreen = () => {
    window.removeEventListener("resize", onResize);
    cleanupShell();
  };
  // ordinateur : pincer sur le pavé tactile, ou Ctrl + molette
  stageEl.addEventListener("wheel", (ev) => {
    if (!ev.ctrlKey) return;
    ev.preventDefault();
    zoomAround(anchorAt(ev.clientX, ev.clientY), view.scale * Math.exp(-ev.deltaY / 120), ev.clientX, ev.clientY);
  }, { passive: false });

  // --- gestes ------------------------------------------------------------------
  // Le dessin laisse la page défiler (touch-action: pan-y dans styles.css) :
  // rien n'est colorié tant qu'on ne sait pas si le doigt tapote ou fait défiler.
  //  - tapoter : colorie, pose ou enlève un tampon, quand le doigt se relève ;
  //  - deux doigts : zoome et déplace le dessin ;
  //  - glisser, dessin agrandi : déplace le dessin ;
  //  - glisser un tampon (onglet Tampons) : le déplace ;
  //  - glisser vers le haut ou le bas : fait défiler la page, ne colorie jamais ;
  //  - glisser de côté en mode « Détails » : colorie les zones traversées, et
  //    le doigt peut ensuite partir dans tous les sens.
  const TAP_SLOP = 10; // tremblement toléré pour un tapotement (px à l'écran)
  const isStampTool = () => paint.kind === "stamp" || paint.kind === "eraser";

  // tampon sous le doigt, avec un peu de tolérance (constante à l'écran)
  function stampUnder(ev) {
    const { x, y } = pixelFromEvent(ev);
    return stampAt(stamps, x, y, (8 * width) / canvas.getBoundingClientRect().width);
  }

  // empêche la page de défiler ou de zoomer quand le geste est pour le dessin
  stageEl.addEventListener("touchstart", (ev) => {
    const mine = ev.touches.length > 1 || view.scale > 1 || (zones && paint.kind === "stamp" && stampUnder(ev.touches[0]) >= 0);
    if (mine && ev.cancelable) ev.preventDefault();
  }, { passive: false });

  function cancelStroke() {
    if (!stroke) return;
    stroke.changes.reverse().forEach(([z, previous]) => setZone(z, previous));
    if (stroke.mode === "move") setStamps(stroke.stampsBefore);
    stroke = null;
  }

  function useStampTool(x, y) {
    if (paint.kind === "eraser") {
      if (stroke.stamp >= 0) setStamps(stamps.filter((_, k) => k !== stroke.stamp));
      else showHint(stamps.length ? "🧽 Touche un tampon pour l'enlever" : "Il n'y a pas de tampon à enlever");
      return;
    }
    const size = (STAMP_SIZES[stampSize] * width) / 850;
    setStamps([...stamps, { motif: paint.motif, x, y, size, angle: Math.round((Math.random() - 0.5) * 40) / 100 }]);
  }

  canvas.addEventListener("pointerdown", (ev) => {
    if (!zones || ev.button > 0) return;
    pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    hintEl.hidden = true;
    if (pointers.size === 2) {
      cancelStroke();
      const start = pinchState();
      pinch = { distance: start.distance, scale: view.scale, anchor: anchorAt(start.x, start.y) };
    }
    if (pointers.size > 1 || stroke) return;
    const { x, y } = pixelFromEvent(ev);
    stroke = {
      pointerId: ev.pointerId, x, y, startX: x, startY: y, clientX: ev.clientX, clientY: ev.clientY,
      viewX: view.x, viewY: view.y, changes: [], started: false, detailsOnly: false, mode: "tap",
      stampsBefore: stamps, stamp: isStampTool() ? stampUnder(ev) : -1,
    };
  });
  canvas.addEventListener("pointermove", (ev) => {
    if (!pointers.has(ev.pointerId)) return;
    pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (pinch) {
      if (pointers.size < 2) return;
      const now = pinchState();
      zoomAround(pinch.anchor, (pinch.scale * now.distance) / pinch.distance, now.x, now.y);
      return;
    }
    if (!stroke || ev.pointerId !== stroke.pointerId || stroke.mode === "ignored") return;
    if (stroke.mode === "tap") {
      const dx = Math.abs(ev.clientX - stroke.clientX);
      const dy = Math.abs(ev.clientY - stroke.clientY);
      if (Math.max(dx, dy) < TAP_SLOP) return;
      const sideways = dx > dy || ev.pointerType === "mouse";
      if (paint.kind === "stamp" && stroke.stamp >= 0) stroke.mode = "move";
      else if (view.scale > 1) stroke.mode = "pan";
      else if (wholeMode || !sideways || isStampTool() || paint.kind === "makeup") stroke.mode = "ignored";
      else stroke.mode = "paint";
      if (stroke.mode === "ignored") return;
      canvas.setPointerCapture(ev.pointerId);
      if (stroke.mode === "paint") paintAt(stroke.startX, stroke.startY);
    }
    if (stroke.mode === "pan") {
      setView(view.scale, stroke.viewX + ev.clientX - stroke.clientX, stroke.viewY + ev.clientY - stroke.clientY);
      return;
    }
    const { x, y } = pixelFromEvent(ev);
    if (stroke.mode === "move") {
      const origin = stroke.stampsBefore[stroke.stamp];
      const moved = {
        ...origin,
        x: Math.min(width, Math.max(0, origin.x + x - stroke.startX)),
        y: Math.min(height, Math.max(0, origin.y + y - stroke.startY)),
      };
      setStamps(stroke.stampsBefore.map((stamp, k) => (k === stroke.stamp ? moved : stamp)));
      return;
    }
    const length = Math.hypot(x - stroke.x, y - stroke.y);
    if (length < 6) return;
    // points intermédiaires : un geste rapide ne saute aucun détail
    const steps = Math.ceil(length / 4);
    for (let s = 1; s <= steps; s++) {
      paintAt(
        Math.round(stroke.x + ((x - stroke.x) * s) / steps),
        Math.round(stroke.y + ((y - stroke.y) * s) / steps)
      );
    }
    stroke.x = x;
    stroke.y = y;
  });
  function endPinch() {
    if (!pinch) return false;
    if (!pointers.size) pinch = null; // le doigt qui reste posé ne colorie rien
    if (view.scale < 1.08) setView(1, 0, 0);
    return true;
  }
  canvas.addEventListener("pointerup", (ev) => {
    pointers.delete(ev.pointerId);
    if (endPinch() || !stroke || ev.pointerId !== stroke.pointerId) return;
    if (stroke.mode === "tap") {
      if (isStampTool()) useStampTool(stroke.startX, stroke.startY);
      else if (paint.kind === "makeup") showHint("💄 Choisis une couleur juste en dessous");
      else paintAt(stroke.startX, stroke.startY);
    }
    if (stroke.changes.length || stamps !== stroke.stampsBefore) {
      history.push({ zones: stroke.changes, stamps: stroke.stampsBefore, makeup: makeupChoice });
      updateSparkles();
      storeDrawing();
    }
    stroke = null;
    undoBtn.disabled = !history.length;
    checkComplete();
  });
  // le navigateur a pris la main pour faire défiler : on ne garde rien
  canvas.addEventListener("pointercancel", (ev) => {
    pointers.delete(ev.pointerId);
    if (endPinch()) return;
    if (stroke && ev.pointerId === stroke.pointerId) cancelStroke();
  });

  undoBtn.addEventListener("click", () => {
    const last = history.pop();
    undoBtn.disabled = !history.length;
    if (!last) return;
    last.zones.reverse().forEach(([z, previous]) => setZone(z, previous));
    setStamps(last.stamps);
    if (last.makeup !== makeupChoice) setMakeup(last.makeup);
    updateSparkles();
    storeDrawing();
  });

  // page blanche ; s'annule aussi avec la flèche
  function clearDrawing() {
    if (isBlank()) return;
    const changes = [];
    fills.forEach((fill, z) => fill && changes.push([z, fill]));
    history.push({ zones: changes, stamps, makeup: makeupChoice });
    changes.forEach(([z]) => setZone(z, null));
    setStamps([]);
    setMakeup({});
    updateSparkles();
    storeDrawing();
    undoBtn.disabled = false;
    celebrated = false;
    doneEl.hidden = true;
    setView(1, 0, 0);
  }
  wrap.querySelector("#col-clear").addEventListener("click", () => {
    if (!zones) return;
    clearDrawing();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  saveBtn.addEventListener("click", () => {
    if (!zones) return;
    col_downloadCanvas(makePicture(width, true), `${god.id}-mini-olympe.png`);
  });

  // « Ma galerie » : range une copie, puis propose la suite
  archiveBtn.addEventListener("click", async () => {
    if (!zones) return;
    if (isBlank()) {
      showHint("🎨 Colorie d'abord un peu ton dessin");
      return;
    }
    archiveBtn.disabled = true;
    const thumb = makePicture(360, true).toDataURL("image/jpeg", 0.85);
    try {
      const added = await oeuvres_add({
        godId: god.id,
        thumb,
        image: makePicture(width, true).toDataURL("image/jpeg", 0.92),
        sign: col_hash(JSON.stringify(describeDrawing())),
      });
      if (wrap.isConnected) showArchived(thumb, added);
    } catch (e) {
      showHint("Oups, le dessin n'a pas pu être rangé");
    }
    archiveBtn.disabled = false;
  });

  function showArchived(thumb, added) {
    const sheet = document.createElement("div");
    sheet.className = "archive-veil";
    sheet.innerHTML = `
      <div class="archive-card" role="dialog" aria-modal="true" aria-labelledby="archive-title">
        <div class="oeuvre-frame"><img src="${thumb}" alt=""></div>
        <h2 id="archive-title">${added ? "Accroché dans ta galerie !" : "Il est déjà dans ta galerie"}</h2>
        <button type="button" class="btn btn-primary" data-next="continue">🎨 Continuer ce dessin</button>
        <button type="button" class="btn btn-ghost" data-next="blank">📄 Nouvelle page blanche</button>
        <a class="btn btn-ghost" href="#/mes-dessins">🖼️ Voir ma galerie</a>
      </div>`;
    sheet.addEventListener("click", (ev) => {
      const button = ev.target.closest("[data-next]");
      if (!button && ev.target !== sheet) return;
      if (button && button.dataset.next === "blank") clearDrawing();
      sheet.remove();
    });
    wrap.appendChild(sheet);
    sheet.querySelector(".btn").focus({ preventScroll: true });
    if (added) confettiBurst();
  }

  col_buildPalette(wrap, god, onTool);

  function coloredShare() {
    let colored = 0;
    fills.forEach((fill, z) => {
      if (fill) colored += zoneShare(z);
    });
    return colored;
  }

  function checkComplete() {
    if (celebrated) return;
    // Seuil volontairement pas trop strict : un enfant ne coloriera pas
    // forcément tous les petits détails, et ce n'est pas grave.
    if (coloredShare() < COL_DONE_SHARE) return;
    celebrated = true;
    markColored(god.id);
    confettiBurst();
    doneEl.hidden = false;
    setTimeout(() => (doneEl.hidden = true), 5000);
  }
}

// --- étoiles qui scintillent par-dessus les zones pailletées ---------------
function col_createSparkles(canvas) {
  const MAX_STARS = 140;
  const ctx = canvas.getContext("2d");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let stars = [];
  let running = false;
  let last = 0;

  const drawStar = (c, star, glow) => {
    const r = star.size * glow;
    if (r < 0.8) return;
    c.globalAlpha = Math.min(1, glow * 1.3);
    c.fillStyle = "#ffffff";
    c.shadowColor = "rgba(255, 214, 90, 0.95)";
    c.shadowBlur = 7;
    c.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (Math.PI / 4) * k;
      const q = k % 2 ? r * 0.2 : r;
      c.lineTo(star.x + Math.cos(a) * q, star.y + Math.sin(a) * q);
    }
    c.fill();
  };
  const drawAll = (c, glowOf) => {
    c.save();
    stars.forEach((star) => drawStar(c, star, glowOf(star)));
    c.restore();
  };
  const tick = (now) => {
    if (!canvas.isConnected || !stars.length) {
      running = false;
      return;
    }
    requestAnimationFrame(tick);
    if (now - last < 45) return;
    last = now;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawAll(ctx, (star) => Math.max(0, Math.sin(now / star.period + star.phase)) ** 3);
  };

  return {
    resize(width, height) {
      canvas.width = width;
      canvas.height = height;
    },
    update(zones, width, fills) {
      // tirage pseudo-aléatoire : les mêmes étoiles pour le même dessin
      let seed = 7;
      const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const spots = [];
      fills.forEach((fill, z) => {
        if (!fill || !fill.glitter) return;
        const from = zones.start[z];
        const area = zones.start[z + 1] - from;
        const wanted = area / 1500;
        const n = Math.floor(wanted) + (random() < wanted % 1 ? 1 : 0);
        for (let k = 0; k < n; k++) spots.push(zones.pixels[from + Math.floor(random() * area)]);
      });
      const keep = Math.min(1, MAX_STARS / spots.length);
      stars = spots.filter(() => random() <= keep).map((i) => ({
        x: i % width,
        y: (i / width) | 0,
        size: 7 + random() * 11,
        phase: random() * Math.PI * 2,
        period: 380 + random() * 520,
      }));
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (still) drawAll(ctx, (star) => 0.4 + (star.phase % 0.6));
      else if (stars.length && !running) {
        running = true;
        requestAnimationFrame(tick);
      }
    },
    drawStill(c) {
      drawAll(c, (star) => 0.4 + (star.phase % 0.6));
    },
  };
}
