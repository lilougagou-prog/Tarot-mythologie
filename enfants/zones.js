// ============================================================================
// Mini Olympe — découpage d'un dessin au trait en zones à colorier
// Aucune dépendance au DOM : reçoit la luminosité de chaque pixel, renvoie le
// numéro de zone de CHAQUE pixel, traits compris. La couleur passe donc sous
// le trait (redessiné par-dessus) et il ne reste aucun liseré blanc.
// ============================================================================

const ZONE_WALL = 225;        // luminosité en dessous de laquelle un pixel est un trait
const ZONE_GAP = 4.2;         // demi-largeur (px) des petits trous de trait à refermer
const ZONE_CORRIDOR = 0.45;   // passage plus large que ce ratio : même zone, pas un trou
const ZONE_MIN_AREA = 30;     // poussière : absorbée par la zone voisine
const ZONE_SMALL_AREA = 260;  // petit détail : regroupé avec les petits détails voisins
const ZONE_GROUP_AREA = 900;  // taille max d'un groupe de petits détails

function zones_build(luma, width, height) {
  const size = width * height;
  const labels = new Int32Array(size); // 0 = pas encore attribué

  // 1. distance de chaque pixel blanc au trait le plus proche
  const dist = new Float32Array(size);
  for (let i = 0; i < size; i++) dist[i] = luma[i] <= ZONE_WALL ? 0 : 1e6;
  const D = Math.SQRT2;
  for (let y = 0, i = 0; y < height; y++) {
    for (let x = 0; x < width; x++, i++) {
      let d = dist[i];
      if (!d) continue;
      if (x > 0) d = Math.min(d, dist[i - 1] + 1);
      if (y > 0) {
        d = Math.min(d, dist[i - width] + 1);
        if (x > 0) d = Math.min(d, dist[i - width - 1] + D);
        if (x < width - 1) d = Math.min(d, dist[i - width + 1] + D);
      }
      dist[i] = d;
    }
  }
  for (let y = height - 1, i = size - 1; y >= 0; y--) {
    for (let x = width - 1; x >= 0; x--, i--) {
      let d = dist[i];
      if (!d) continue;
      if (x < width - 1) d = Math.min(d, dist[i + 1] + 1);
      if (y < height - 1) {
        d = Math.min(d, dist[i + width] + 1);
        if (x < width - 1) d = Math.min(d, dist[i + width + 1] + D);
        if (x > 0) d = Math.min(d, dist[i + width - 1] + D);
      }
      dist[i] = d;
    }
  }

  const forNeighbours = (i, fn) => {
    const x = i % width;
    if (x > 0) fn(i - 1);
    if (x < width - 1) fn(i + 1);
    if (i >= width) fn(i - width);
    if (i < size - width) fn(i + width);
  };

  let count = 0;
  const stack = new Int32Array(size);
  const labelComponents = (accept, minArea) => {
    const seen = new Uint8Array(size);
    for (let s = 0; s < size; s++) {
      if (seen[s] || labels[s] || !accept(s)) continue;
      let top = 0;
      let end = 1;
      stack[0] = s;
      seen[s] = 1;
      while (top < end) {
        forNeighbours(stack[top++], (n) => {
          if (!seen[n] && !labels[n] && accept(n)) {
            seen[n] = 1;
            stack[end++] = n;
          }
        });
      }
      if (end < minArea) continue;
      count++;
      for (let k = 0; k < end; k++) labels[stack[k]] = count;
    }
  };

  // Agrandit les zones pixel par pixel, du niveau le plus haut au plus bas.
  const grow = (accept, levelOf) => {
    const buckets = Array.from({ length: 256 }, () => []);
    const queued = new Uint8Array(size);
    let level = 255;
    const push = (i) => {
      if (queued[i] || labels[i] || !accept(i)) return;
      queued[i] = 1;
      const l = levelOf(i);
      buckets[l].push(i);
      if (l > level) level = l;
    };
    for (let i = 0; i < size; i++) if (labels[i]) forNeighbours(i, push);
    const heads = new Int32Array(256);
    while (level >= 0) {
      if (heads[level] >= buckets[level].length) {
        level--;
        continue;
      }
      const i = buckets[level][heads[level]++];
      // zone voisine la plus représentée
      let best = 0;
      let bestDist = -1;
      forNeighbours(i, (n) => {
        if (labels[n] && dist[n] > bestDist) {
          best = labels[n];
          bestDist = dist[n];
        }
      });
      labels[i] = best;
      forNeighbours(i, push);
    }
  };

  // 2. cœur des zones : en restant à distance des traits, on ne passe pas par
  //    les petits trous ; puis on complète jusqu'aux traits.
  const isFree = (i) => dist[i] > 0;
  labelComponents((i) => dist[i] > ZONE_GAP, 1);
  grow(isFree, (i) => Math.min(255, Math.round(dist[i] * 8)));
  labelComponents(isFree, ZONE_MIN_AREA);

  // 3. deux zones qui communiquent par un passage aussi large qu'elles (pli,
  //    mèche, tige...) n'en font qu'une ; un simple trou de trait les sépare.
  const parent = new Int32Array(count + 1).map((_, i) => i);
  const find = (a) => {
    while (parent[a] !== a) a = parent[a] = parent[parent[a]];
    return a;
  };
  const radius = new Float32Array(count + 1);
  for (let i = 0; i < size; i++) if (dist[i] > radius[labels[i]]) radius[labels[i]] = dist[i];
  const openings = new Map();
  const eachBorder = (fn) => {
    for (let i = 0; i < size; i++) {
      if (i % width < width - 1 && labels[i] !== labels[i + 1]) fn(i, i + 1);
      if (i < size - width && labels[i] !== labels[i + width]) fn(i, i + width);
    }
  };
  const keyOf = (a, b) => (a < b ? a * 65536 + b : b * 65536 + a);
  eachBorder((i, n) => {
    if (!isFree(i) || !isFree(n) || !labels[i] || !labels[n]) return;
    const key = keyOf(labels[i], labels[n]);
    openings.set(key, Math.max(openings.get(key) || 0, Math.min(dist[i], dist[n])));
  });
  [...openings].sort((p, q) => q[1] - p[1]).forEach(([key, open]) => {
    const a = find(Math.floor(key / 65536));
    const b = find(key % 65536);
    if (a === b || open < ZONE_CORRIDOR * Math.min(radius[a], radius[b])) return;
    parent[b] = a;
    radius[a] = Math.max(radius[a], radius[b]);
  });
  for (let i = 0; i < size; i++) labels[i] = find(labels[i]);

  // 4. la couleur continue sous les traits, jusqu'à leur partie la plus sombre
  grow(() => true, (i) => Math.round(luma[i]));

  // 5. petits détails voisins (grains, mailles, mèches) regroupés
  const area = new Int32Array(count + 1);
  for (let i = 0; i < size; i++) area[labels[i]]++;
  const borders = new Map();
  eachBorder((i, n) => {
    const a = labels[i];
    const b = labels[n];
    if (area[a] > ZONE_SMALL_AREA || area[b] > ZONE_SMALL_AREA) return;
    const key = keyOf(a, b);
    borders.set(key, (borders.get(key) || 0) + 1);
  });
  [...borders].sort((p, q) => q[1] - p[1]).forEach(([key]) => {
    const a = find(Math.floor(key / 65536));
    const b = find(key % 65536);
    if (a === b || area[a] + area[b] > ZONE_GROUP_AREA) return;
    parent[b] = a;
    area[a] += area[b];
  });

  // 6. numérotation finale 0..n-1, avec la liste des pixels de chaque zone
  const ids = new Map();
  const zoneOf = new Uint16Array(size);
  for (let i = 0; i < size; i++) {
    const root = find(labels[i]);
    if (!ids.has(root)) ids.set(root, ids.size);
    zoneOf[i] = ids.get(root);
  }
  return zones_index(zoneOf, ids.size);
}

// Range les pixels par zone : ceux de la zone z sont pixels[start[z]..start[z + 1]].
function zones_index(zoneOf, count) {
  const size = zoneOf.length;
  const start = new Int32Array(count + 1);
  for (let i = 0; i < size; i++) start[zoneOf[i] + 1]++;
  for (let z = 0; z < count; z++) start[z + 1] += start[z];
  const cursor = start.slice();
  const pixels = new Int32Array(size);
  for (let i = 0; i < size; i++) pixels[cursor[zoneOf[i]]++] = i;
  return { count, zoneOf, start, pixels };
}

// Découpe de nouvelles zones à la main : chaque polygone [x, y, x, y...] devient
// une zone (yeux, petits morceaux de visage dont le contour est trop ouvert).
// Renvoie les zones mises à jour ; les nouvelles sont numérotées à la suite.
function zones_cut(zones, polygons, width, height) {
  polygons.forEach((p, k) => {
    for (let y = 0; y < height; y++) {
      const crossings = [];
      for (let a = 0; a < p.length; a += 2) {
        const b = (a + 2) % p.length;
        const [x1, y1, x2, y2] = [p[a], p[a + 1], p[b], p[b + 1]];
        if (y1 <= y !== y2 <= y) crossings.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
      }
      crossings.sort((m, n) => m - n);
      for (let c = 0; c + 1 < crossings.length; c += 2) {
        for (let x = Math.max(0, Math.ceil(crossings[c])); x <= Math.min(width - 1, crossings[c + 1]); x++) {
          zones.zoneOf[y * width + x] = zones.count + k;
        }
      }
    }
  });
  return zones_index(zones.zoneOf, zones.count + polygons.length);
}

// Ajoute un trait noir au dessin : courbe [x départ, y départ, x contrôle,
// y contrôle, x fin, y fin], dessinée dans la luminosité des pixels.
function zones_drawCurve(luma, width, height, [x0, y0, cx, cy, x1, y1], thickness) {
  const r = thickness / 2;
  for (let s = 0; s <= 400; s++) {
    const t = s / 400;
    const px = (1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * cx + t * t * x1;
    const py = (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * cy + t * t * y1;
    for (let y = Math.floor(py - r - 1); y <= py + r + 1; y++) {
      for (let x = Math.floor(px - r - 1); x <= px + r + 1; x++) {
        if (x < 0 || y < 0 || x >= width || y >= height) continue;
        const edge = Math.hypot(x - px, y - py) - r; // < 0 : dans le trait
        const value = Math.round(255 * Math.min(1, Math.max(0, edge + 0.5)));
        const i = y * width + x;
        if (value < luma[i]) luma[i] = value;
      }
    }
  }
}
