// ============================================================================
// Mini Olympe — maquillage des visages : joues et lèvres légèrement rosées
// Apparaît quand la peau est coloriée et que le relief est actif.
//   lips   : contour des lèvres [x, y, x, y...] (pixels de l'image d'origine)
//   cheeks : une ellipse par joue [centre x, centre y, rayon x, rayon y]
// ============================================================================

const COLORING_FACES = {
  demeter: { lips: [437.2, 219.0, 446.3, 218.0, 454.7, 216.5, 463.0, 218.7, 459.3, 223.7, 459.3, 228.7, 456.0, 232.0, 449.7, 231.5, 444.7, 228.7], cheeks: [[427.2, 193.7, 12.0, 8.7]] },
  zeus: { lips: [], cheeks: [[423.8, 165.8, 11.3, 8.0]] },
  hera: { lips: [436.0, 186.3, 444.7, 184.2, 451.3, 181.7, 456.3, 183.3, 457.2, 188.0, 455.5, 193.8, 450.5, 195.7, 443.8, 193.8], cheeks: [[422.2, 163.8, 12.0, 8.7]] },
  athena: { lips: [455.5, 275.2, 463.0, 273.5, 470.5, 269.0, 478.0, 270.5, 478.3, 276.8, 477.2, 282.7, 473.8, 285.3, 464.7, 283.5], cheeks: [[443.0, 250.2, 12.0, 8.7]] },
  apollon: { lips: [426.3, 238.3, 434.7, 236.7, 443.8, 232.2, 451.3, 233.7, 451.3, 240.3, 450.5, 245.3, 446.3, 247.8, 436.3, 245.3], cheeks: [[413.0, 213.7, 11.3, 8.0]] },
  artemis: { lips: [454.3, 238.7, 463.0, 236.7, 472.2, 232.7, 479.7, 234.5, 477.7, 240.3, 477.7, 246.2, 474.7, 249.2, 463.8, 247.0], cheeks: [[441.3, 212.8, 12.0, 8.7]] },
  aphrodite: { lips: [446.3, 157.0, 454.7, 156.7, 460.5, 155.8, 464.7, 157.0, 461.3, 160.8, 461.7, 164.2, 459.7, 166.7, 452.7, 164.5], cheeks: [[437.2, 142.5, 8.7, 6.3]] },
  dionysos: { lips: [432.2, 210.7, 444.7, 210.3, 454.7, 208.2, 462.2, 211.2, 460.5, 216.2, 460.0, 221.2, 456.3, 224.0, 443.8, 221.5], cheeks: [[421.3, 192.0, 12.0, 8.7]] },
  hephaistos: { lips: [], cheeks: [[399.0, 170.3, 10.0, 7.3]] },
  hestia: { lips: [395.0, 196.7, 386.7, 197.0, 380.0, 195.7, 374.2, 197.3, 375.8, 201.2, 378.0, 207.0, 382.5, 209.3, 389.2, 206.2], cheeks: [[402.5, 178.7, 11.3, 8.3]] },
  poseidon: { lips: [452.2, 169.7, 471.3, 168.0, 472.2, 176.3, 454.7, 178.0], cheeks: [[445.5, 145.5, 8.7, 6.3]] },
  hades: { lips: [439.7, 163.8, 454.7, 163.0, 455.5, 171.3, 441.3, 173.0], cheeks: [[426.3, 138.8, 8.0, 6.0]] },
  hermes: { lips: [453.5, 223.7, 464.3, 222.5, 471.8, 219.8, 477.7, 221.7, 476.3, 226.7, 473.5, 233.0, 468.5, 234.3, 462.3, 231.7], cheeks: [[439.3, 205.8, 11.0, 7.7]] },
  circe: { lips: [423.3, 298.0, 433.3, 296.8, 442.5, 294.8, 448.3, 296.5, 453.3, 296.0, 461.7, 302.7, 456.7, 308.5, 450.0, 313.5, 441.7, 313.2, 433.3, 308.0], cheeks: [[414.2, 273.5, 12.0, 9.0], [479.2, 272.7, 8.0, 8.3]] },
  hygie: { lips: [375.0, 348.3, 380.0, 342.8, 385.0, 342.8, 390.8, 340.3, 401.7, 341.2, 413.3, 340.0, 407.5, 349.2, 401.7, 355.3, 393.3, 359.3, 384.2, 358.0], cheeks: [[413.3, 313.3, 12.7, 9.3], [352.5, 313.3, 7.7, 7.7]] },
  hecate: { lips: [433.0, 340.7, 441.7, 338.3, 450.0, 334.5, 454.7, 335.5, 460.0, 334.5, 465.8, 340.7, 460.8, 348.7, 453.3, 350.7, 445.0, 349.2], cheeks: [[414.2, 316.2, 11.0, 8.3], [473.3, 315.3, 7.7, 7.7]] },
  iris: { lips: [390.0, 319.5, 400.0, 319.0, 408.3, 317.5, 413.3, 319.0, 418.7, 318.2, 424.7, 324.0, 420.8, 329.5, 416.7, 332.8, 410.0, 334.3, 400.8, 330.7], cheeks: [[378.3, 294.5, 11.7, 8.7], [438.3, 297.0, 7.7, 7.7]] },
};

// Une valeur par pixel : > 0 sur les joues, < 0 sur les lèvres, 0 ailleurs.
function buildMakeup(face, scale, width, height) {
  const map = new Float32Array(width * height);
  if (!face) return map;
  face.cheeks.forEach((cheek) => {
    const [cx, cy, rx, ry] = cheek.map((v) => v * scale);
    const wide = 2; // bord très fondu
    for (let y = Math.max(0, Math.floor(cy - ry * wide)); y <= Math.min(height - 1, cy + ry * wide); y++) {
      for (let x = Math.max(0, Math.floor(cx - rx * wide)); x <= Math.min(width - 1, cx + rx * wide); x++) {
        const d = ((x - cx) / (rx * wide)) ** 2 + ((y - cy) / (ry * wide)) ** 2;
        if (d < 1) map[y * width + x] = (1 - d) ** 2;
      }
    }
  });
  const p = face.lips.map((v) => v * scale);
  if (p.length) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const c = canvas.getContext("2d", { willReadFrequently: true });
    const n = p.length / 2;
    const at = (k) => [p[(k % n) * 2], p[(k % n) * 2 + 1]];
    c.beginPath();
    for (let k = 0; k < n; k++) {
      const [ax, ay] = at(k);
      const [bx, by] = at(k + 1);
      if (k === 0) c.moveTo((ax + at(n - 1)[0]) / 2, (ay + at(n - 1)[1]) / 2);
      c.quadraticCurveTo(ax, ay, (ax + bx) / 2, (ay + by) / 2);
    }
    c.fill();
    const xs = p.filter((_, i) => i % 2 === 0);
    const ys = p.filter((_, i) => i % 2 === 1);
    const x0 = Math.floor(Math.min(...xs)) - 3;
    const y0 = Math.floor(Math.min(...ys)) - 3;
    const w = Math.ceil(Math.max(...xs)) + 3 - x0;
    const h = Math.ceil(Math.max(...ys)) + 3 - y0;
    const data = c.getImageData(x0, y0, w, h).data;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      let sum = 0; // léger flou
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) sum += data[((y + dy) * w + x + dx) * 4 + 3];
      if (sum) map[(y0 + y) * width + x0 + x] = -sum / (9 * 255);
    }
  }
  return map;
}

// --- maquillage au choix (déesses seulement) ---------------------------------
// color + alpha : teinte posée sur la peau. Sans color : le rosé discret
// d'origine, qui suit la carnation (voir shadePixel dans game-coloriage.js).
const MAKEUP_GODS = ["aphrodite", "artemis", "athena", "circe", "demeter", "hecate", "hera", "hestia", "hygie", "iris"];
const MAKEUP_CHOICES = {
  yeux: {
    label: "Yeux",
    options: [
      { id: "bleu", name: "Bleu", color: "#2f86e0", alpha: 0.75 },
      { id: "noir", name: "Noir", color: "#23202b", alpha: 0.72 },
      { id: "rose", name: "Rose", color: "#ee4f9b", alpha: 0.7 },
    ],
  },
  levres: {
    label: "Lèvres",
    options: [
      { id: "naturel", name: "Naturel", swatch: "#f2a59c" },
      { id: "fonce", name: "Bois de rose", color: "#9c3f55", alpha: 0.82 },
      { id: "rouge", name: "Rouge", color: "#cf1020", alpha: 0.88 },
    ],
  },
  joues: {
    label: "Joues",
    options: [
      { id: "tendre", name: "Rose tendre", swatch: "#ffbdb5" },
      { id: "vif", name: "Rose vif", color: "#f0417f", alpha: 0.5 },
      { id: "peche", name: "Pêche", color: "#ff7a35", alpha: 0.5 },
    ],
  },
};

// Fard à paupières : une valeur par pixel, de 1 au ras des cils à 0 vers le
// sourcil. Déduit du contour des yeux (COLORING_CUTS dans groupes.js).
function buildEyeshadow(eyes, scale, width, height) {
  const map = new Float32Array(width * height);
  eyes.forEach((polygon) => {
    const p = polygon.map((v) => v * scale);
    const xs = p.filter((_, i) => i % 2 === 0);
    const x0 = Math.min(...xs);
    const x1 = Math.max(...xs);
    const w = x1 - x0;
    // bord supérieur de l'œil à l'abscisse x
    const topAt = (x) => {
      // en retrait des coins : leurs bords verticaux feraient couler le fard
      const cx = Math.min(x1 - w * 0.12, Math.max(x0 + w * 0.12, x));
      let top = Infinity;
      for (let a = 0; a < p.length; a += 2) {
        const b = (a + 2) % p.length;
        const [ax, ay, bx, by] = [p[a], p[a + 1], p[b], p[b + 1]];
        if (ax <= cx !== bx <= cx) top = Math.min(top, ay + ((cx - ax) / (bx - ax)) * (by - ay));
      }
      return top;
    };
    const lid = w * 0.42; // hauteur du fard
    const wing = w * 0.16; // il dépasse un peu de chaque côté
    for (let x = Math.max(0, Math.floor(x0 - wing)); x <= Math.min(width - 1, x1 + wing); x++) {
      const top = topAt(x);
      if (top === Infinity) continue;
      const side = Math.min(1, (x - (x0 - wing)) / (w * 0.3), (x1 + wing - x) / (w * 0.3));
      for (let y = Math.max(0, Math.floor(top - lid)); y <= Math.min(height - 1, top + 2); y++) {
        const t = Math.max(0, (top - y) / (lid * Math.sqrt(Math.max(0.05, side))));
        if (t < 1) map[y * width + x] = Math.max(map[y * width + x], side * (1 - t * t));
      }
    }
  });
  return map;
}
