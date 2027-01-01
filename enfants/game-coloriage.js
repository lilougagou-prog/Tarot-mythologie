// ============================================================================
// Mini Olympe — mini-jeu Coloriage
// Deux moteurs cohabitent :
//  - un dessin illustré (PNG trait noir), découpé automatiquement en zones
//    (zones.js) puis colorié zone par zone sur canvas, pour les dieux listés
//    dans COLORING_IMAGES ;
//  - à défaut, l'emblème vectoriel généré en JS (icons.js) avec ses régions
//    déjà découpées.
// Ajouter une illustration : déposer le PNG dans assets/coloriage/ et ajouter
// une entrée dans COLORING_IMAGES ci-dessous. Rien d'autre à changer.
// ============================================================================

const COL_PALETTE = [
  "#e03131", "#f76707", "#f59f00", "#ffd43b", "#66a80f", "#12b886",
  "#15aabf", "#1c7ed6", "#3b5bdb", "#9c36b5", "#e64980", "#a15c2a",
  "#ffe0bd", "#f1c27d", "#c68642", "#8d5524", "#495057", "#ffffff",
];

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

function col_hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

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

// Même chose pour l'emblème SVG (moteur 1) : on le redessine sur un canvas
// avant de l'enregistrer, un fichier .svg ne se sauvegarde pas dans Photos.
function col_downloadSvg(svgEl, filename) {
  const clone = svgEl.cloneNode(true);
  clone.querySelectorAll("[data-region]").forEach((region) => {
    const fill = region.style.fill;
    if (fill) region.setAttribute("fill", fill);
  });
  const svgString = new XMLSerializer().serializeToString(clone);
  const svgUrl = URL.createObjectURL(new Blob([svgString], { type: "image/svg+xml;charset=utf-8" }));
  const img = new Image();
  img.onload = () => {
    const vb = svgEl.viewBox.baseVal;
    const scale = 2;
    const canvas = document.createElement("canvas");
    canvas.width = (vb.width || img.naturalWidth) * scale;
    canvas.height = (vb.height || img.naturalHeight) * scale;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(svgUrl);
    col_downloadCanvas(canvas, filename);
  };
  img.src = svgUrl;
}

function renderColoriagePicker(container) {
  const p = loadProgress();
  const intro = document.createElement("p");
  intro.className = "screen-intro";
  intro.textContent = "Choisis un dieu ou un héros à colorier !";
  container.appendChild(intro);

  const grid = document.createElement("div");
  grid.className = "god-grid";
  GODS.forEach((g) => {
    const done = p.coloriage.includes(g.id);
    const illustration = COLORING_IMAGES[g.id];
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
  if (!god) {
    container.innerHTML = `<p class="empty-msg">Ce personnage n'existe pas encore.</p>`;
    return;
  }
  if (COLORING_IMAGES[god.id]) {
    renderColoriageImageGame(container, god);
  } else {
    renderColoriageEmblemGame(container, god);
  }
}

// --- coquille commune : entête + emplacement du dessin + palette ----------
function col_buildShell(container, god, contentHtml) {
  const wrap = document.createElement("section");
  wrap.className = "coloriage-screen";
  wrap.innerHTML = `
    <div class="coloriage-heading">
      <div>${renderSymbolBadge(god.symbol, "coloriage-mini-badge")}</div>
      <div>
        <div class="coloriage-name">${god.name}</div>
        <div class="coloriage-sub">${god.symbolName}</div>
      </div>
    </div>
    ${contentHtml}
    <div class="coloriage-toolbar">
      <div class="color-palette" role="listbox" aria-label="Couleurs"></div>
      <div class="coloriage-buttons">
        <button type="button" class="btn btn-ghost" id="col-undo" disabled>↶ Annuler</button>
        <button type="button" class="btn btn-ghost" id="col-clear">↺ Effacer</button>
        <button type="button" class="btn btn-primary" id="col-save">💾 Enregistrer</button>
      </div>
    </div>
    <div class="coloriage-done-msg" id="col-done" hidden>
      🎉 Bravo, tu as colorié ${god.name} ! 🎉
    </div>
  `;
  container.appendChild(wrap);
  return wrap;
}

function col_buildPalette(wrap, onSelect) {
  const paletteEl = wrap.querySelector(".color-palette");
  COL_PALETTE.forEach((color, i) => {
    const sw = document.createElement("button");
    sw.type = "button";
    sw.className = "color-swatch" + (i === 0 ? " selected" : "");
    sw.style.background = color;
    sw.setAttribute("aria-label", "Couleur");
    sw.addEventListener("click", () => {
      paletteEl.querySelectorAll(".color-swatch").forEach((s) => s.classList.remove("selected"));
      sw.classList.add("selected");
      onSelect(color);
    });
    paletteEl.appendChild(sw);
  });
  return COL_PALETTE[0];
}

// --- moteur 1 : emblème vectoriel, régions déjà découpées (icons.js) ------
function renderColoriageEmblemGame(container, god) {
  const { svg, regionIds } = buildColoringPage(god);
  const painted = new Set();
  let selectedColor = COL_PALETTE[0];
  let celebrated = false;

  const wrap = col_buildShell(container, god, `<div class="coloring-svg-wrap">${svg}</div>`);
  selectedColor = col_buildPalette(wrap, (c) => (selectedColor = c));

  const svgEl = wrap.querySelector(".coloring-svg");
  const undoBtn = wrap.querySelector("#col-undo");
  const history = [];
  svgEl.addEventListener("click", (ev) => {
    const region = ev.target.closest("[data-region]");
    if (!region) return;
    if (region.style.fill && region.dataset.color === selectedColor) return;
    history.push([region, region.dataset.color || ""]);
    setRegion(region, selectedColor);
    undoBtn.disabled = false;
    checkComplete();
  });

  function setRegion(region, color) {
    region.style.fill = color;
    region.dataset.color = color;
    const id = region.getAttribute("data-region");
    if (color) painted.add(id);
    else painted.delete(id);
  }

  undoBtn.addEventListener("click", () => {
    const last = history.pop();
    if (last) setRegion(last[0], last[1]);
    undoBtn.disabled = !history.length;
  });

  wrap.querySelector("#col-clear").addEventListener("click", () => {
    svgEl.querySelectorAll("[data-region]").forEach((r) => setRegion(r, ""));
    history.length = 0;
    undoBtn.disabled = true;
    celebrated = false;
    wrap.querySelector("#col-done").hidden = true;
  });

  wrap.querySelector("#col-save").addEventListener("click", () => {
    col_downloadSvg(svgEl, `${god.id}-mini-olympe.png`);
  });

  function checkComplete() {
    if (celebrated || painted.size < regionIds.length) return;
    celebrated = true;
    markColored(god.id);
    confettiBurst();
    wrap.querySelector("#col-done").hidden = false;
  }
}

// --- moteur 2 : illustration PNG découpée en zones (zones.js) -------------
// Le dessin affiché = couleur de la zone × encre du trait. La couleur passe
// sous le trait, qui garde ses dégradés : ni liseré blanc, ni bord en escalier.
function renderColoriageImageGame(container, god) {
  let selectedColor = COL_PALETTE[0];
  let celebrated = false;
  let ctx, width, height, zones, ink, frame, edges;
  let zoneColors = []; // couleur "#rrggbb" de chaque zone, ou null
  let zoneRgb; // la même chose en RGB, pour le rendu
  let history = []; // un élément par geste : [[zone, couleur précédente], ...]
  let stroke = null; // geste en cours
  let renderQueued = false;
  let groupOf; // zone -> toutes les zones à colorier avec elle (groupes.js)
  let wholeMode = true; // « Grandes zones » (true) ou « Détails » (false)

  const wrap = col_buildShell(
    container,
    god,
    `<div class="coloring-svg-wrap coloring-canvas-wrap">
      <p class="coloring-loading" id="col-loading">Chargement du dessin…</p>
      <canvas class="coloring-canvas" id="col-canvas" hidden></canvas>
    </div>
    <div class="coloring-modes" role="group" aria-label="Façon de colorier">
      <button type="button" class="coloring-mode" data-mode="whole" aria-pressed="true">🪄 Grandes zones</button>
      <button type="button" class="coloring-mode" data-mode="detail" aria-pressed="false">🔍 Détails</button>
    </div>`
  );
  selectedColor = col_buildPalette(wrap, (c) => (selectedColor = c));

  const canvas = wrap.querySelector("#col-canvas");
  const loadingEl = wrap.querySelector("#col-loading");
  const doneEl = wrap.querySelector("#col-done");
  const undoBtn = wrap.querySelector("#col-undo");
  const modeBtns = wrap.querySelectorAll(".coloring-mode");
  modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      wholeMode = btn.dataset.mode === "whole";
      modeBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    });
  });

  const img = new Image();
  img.onload = () => {
    const scale = Math.min(1, COL_CANVAS_MAX_WIDTH / img.naturalWidth);
    width = Math.round(img.naturalWidth * scale);
    height = Math.round(img.naturalHeight * scale);
    canvas.width = width;
    canvas.height = height;
    ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    frame = ctx.getImageData(0, 0, width, height);

    const size = width * height;
    const luma = new Uint8Array(size);
    ink = new Float32Array(size);
    for (let i = 0, o = 0; i < size; i++, o += 4) {
      luma[i] = frame.data[o] * 0.299 + frame.data[o + 1] * 0.587 + frame.data[o + 2] * 0.114;
      ink[i] = Math.min(1, luma[i] / COL_PAPER_WHITE);
    }
    (COLORING_SEAMS[god.id] || []).forEach((seam) => drawSeam(luma, seam.map((v) => v * scale)));

    zones = zones_build(luma, width, height);
    zoneColors = new Array(zones.count).fill(null);
    zoneRgb = new Uint8Array(zones.count * 3).fill(255);
    edges = findEdges();
    groupOf = buildGroups(scale);
    for (let z = 0; z < zones.count; z++) paintZonePixels(z);
    ctx.putImageData(frame, 0, 0);
    loadingEl.hidden = true;
    canvas.hidden = false;
  };
  img.onerror = () => {
    loadingEl.textContent = "Impossible de charger le dessin. Réessaie plus tard.";
  };
  img.src = COLORING_IMAGES[god.id];

  function buildGroups(scale) {
    const result = new Array(zones.count);
    Object.values(COLORING_GROUPS[god.id] || {}).forEach((points) => {
      const members = new Set();
      for (let k = 0; k < points.length; k += 2) {
        const x = Math.min(width - 1, Math.round(points[k] * scale));
        const y = Math.min(height - 1, Math.round(points[k + 1] * scale));
        members.add(zones.zoneOf[y * width + x]);
      }
      const list = [...members].filter((z) => !result[z]);
      list.forEach((z) => (result[z] = list));
    });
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

  function paintZonePixels(z) {
    const r = zoneRgb[z * 3];
    const g = zoneRgb[z * 3 + 1];
    const b = zoneRgb[z * 3 + 2];
    for (let k = zones.start[z]; k < zones.start[z + 1]; k++) {
      const i = zones.pixels[k];
      const o = i * 4;
      frame.data[o] = r * ink[i];
      frame.data[o + 1] = g * ink[i];
      frame.data[o + 2] = b * ink[i];
      frame.data[o + 3] = 255;
    }
  }

  function smoothEdges() {
    const { zoneOf } = zones;
    for (let k = 0; k < edges.length; k++) {
      const i = edges[k];
      let r = 0;
      let g = 0;
      let b = 0;
      for (let dy = -width; dy <= width; dy += width) {
        for (let dx = -1; dx <= 1; dx++) {
          const z = zoneOf[i + dy + dx] * 3;
          r += zoneRgb[z];
          g += zoneRgb[z + 1];
          b += zoneRgb[z + 2];
        }
      }
      const o = i * 4;
      const f = ink[i] / 9;
      frame.data[o] = r * f;
      frame.data[o + 1] = g * f;
      frame.data[o + 2] = b * f;
    }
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
    smoothEdges();
    ctx.putImageData(frame, 0, 0);
  }

  function setZone(z, color) {
    zoneColors[z] = color;
    zoneRgb.set(color ? col_hexToRgb(color) : [255, 255, 255], z * 3);
    paintZonePixels(z);
    queueRender();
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
    targets.forEach((t) => {
      if (zoneColors[t] === selectedColor) return;
      stroke.changes.push([t, zoneColors[t]]);
      setZone(t, selectedColor);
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

  canvas.addEventListener("pointerdown", (ev) => {
    if (!zones || stroke) return;
    canvas.setPointerCapture(ev.pointerId);
    const { x, y } = pixelFromEvent(ev);
    stroke = { pointerId: ev.pointerId, x, y, changes: [], started: false, detailsOnly: false };
    paintAt(x, y);
  });
  canvas.addEventListener("pointermove", (ev) => {
    if (wholeMode || !stroke || ev.pointerId !== stroke.pointerId) return;
    const { x, y } = pixelFromEvent(ev);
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
  const endStroke = (ev) => {
    if (!stroke || ev.pointerId !== stroke.pointerId) return;
    if (stroke.changes.length) history.push(stroke.changes);
    stroke = null;
    undoBtn.disabled = !history.length;
    checkComplete();
  };
  canvas.addEventListener("pointerup", endStroke);
  canvas.addEventListener("pointercancel", endStroke);

  undoBtn.addEventListener("click", () => {
    const changes = history.pop();
    if (changes) changes.reverse().forEach(([z, previous]) => setZone(z, previous));
    undoBtn.disabled = !history.length;
  });

  wrap.querySelector("#col-clear").addEventListener("click", () => {
    if (!zones) return;
    for (let z = 0; z < zones.count; z++) if (zoneColors[z]) setZone(z, null);
    history = [];
    undoBtn.disabled = true;
    celebrated = false;
    doneEl.hidden = true;
  });

  wrap.querySelector("#col-save").addEventListener("click", () => {
    if (!zones) return;
    flushRender();
    col_downloadCanvas(canvas, `${god.id}-mini-olympe.png`);
  });

  function checkComplete() {
    if (celebrated) return;
    // Seuil volontairement pas trop strict : un enfant ne coloriera pas
    // forcément tous les petits détails, et ce n'est pas grave.
    let colored = 0;
    zoneColors.forEach((color, z) => {
      if (color) colored += zoneShare(z);
    });
    if (colored < 0.7) return;
    celebrated = true;
    markColored(god.id);
    confettiBurst();
    doneEl.hidden = false;
  }
}
