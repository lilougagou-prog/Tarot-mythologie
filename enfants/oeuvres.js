// ============================================================================
// Mini Olympe — « Ma galerie » : les dessins que l'enfant a décidé de garder
//
// Stockée dans IndexedDB (localStorage est trop petit pour des images), sur
// l'appareil seulement. Deux tables pour que la liste reste légère :
//   cadres : { id, godId, date, thumb, sign }   images : { id, image }
// ============================================================================

let oeuvresDb = null;
function oeuvres_open() {
  if (!oeuvresDb) {
    oeuvresDb = new Promise((resolve, reject) => {
      const request = indexedDB.open("miniolympe_galerie", 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore("cadres", { keyPath: "id", autoIncrement: true });
        request.result.createObjectStore("images", { keyPath: "id" });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    oeuvresDb.catch(() => (oeuvresDb = null));
  }
  return oeuvresDb;
}

// Exécute work(cadres, images) et renvoie le résultat de la requête rendue.
async function oeuvres_run(mode, work) {
  const db = await oeuvres_open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(["cadres", "images"], mode);
    const request = work(tx.objectStore("cadres"), tx.objectStore("images"));
    tx.oncomplete = () => resolve(request && request.result);
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
}

// les plus récents d'abord
const oeuvres_list = () => oeuvres_run("readonly", (cadres) => cadres.getAll()).then((list) => list.reverse());
const oeuvres_image = (id) => oeuvres_run("readonly", (_, images) => images.get(id)).then((row) => row && row.image);
const oeuvres_delete = (id) => oeuvres_run("readwrite", (cadres, images) => {
  images.delete(id);
  return cadres.delete(id);
});

// sign : empreinte du coloriage, pour ne pas ranger deux fois le même.
// Renvoie true si le dessin a été ajouté, false s'il y était déjà.
async function oeuvres_add({ godId, thumb, image, sign }) {
  const list = await oeuvres_list();
  if (list.some((item) => item.godId === godId && item.sign === sign)) return false;
  await oeuvres_run("readwrite", (cadres, images) => {
    const request = cadres.add({ godId, thumb, sign, date: Date.now() });
    request.onsuccess = () => images.add({ id: request.result, image });
    return request;
  });
  // demande au navigateur de ne pas effacer les dessins pour gagner de la place
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  return true;
}

const oeuvres_name = (item) => (getGod(item.godId) || { name: "Dessin" }).name;
const oeuvres_date = (item) => new Date(item.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

// --- écrans ------------------------------------------------------------------
async function renderOeuvres(container, param) {
  const wrap = document.createElement("section");
  wrap.className = "oeuvres-screen";
  container.appendChild(wrap);
  let list;
  try {
    list = await oeuvres_list();
  } catch (e) {
    wrap.innerHTML = `<p class="empty-msg">Ta galerie ne s'ouvre pas sur cet appareil.</p>`;
    return;
  }
  if (!wrap.isConnected) return; // l'enfant a déjà changé d'écran
  const index = list.findIndex((item) => String(item.id) === param);
  if (index >= 0) renderOeuvre(wrap, list, index);
  else renderOeuvresList(wrap, list);
}

function renderOeuvresList(wrap, list) {
  if (!list.length) {
    wrap.innerHTML = `
      <div class="oeuvres-empty">
        <div class="oeuvres-empty-emoji">🖼️</div>
        <p>Ta galerie est encore vide.</p>
        <p>Colorie un dessin, puis touche 🖼️ en haut de l'écran pour l'accrocher ici.</p>
        <a class="btn btn-primary" href="#/coloriage">🎨 Colorier</a>
      </div>`;
    return;
  }
  const grid = document.createElement("div");
  grid.className = "oeuvres-grid";
  list.forEach((item) => {
    const card = document.createElement("a");
    card.className = "oeuvre-card";
    card.href = `#/mes-dessins/${item.id}`;
    card.innerHTML = `
      <div class="oeuvre-frame"><img src="${item.thumb}" alt=""></div>
      <div class="oeuvre-name">${oeuvres_name(item)}</div>
      <div class="oeuvre-date">${oeuvres_date(item)}</div>`;
    grid.appendChild(card);
  });
  wrap.appendChild(grid);
}

function renderOeuvre(wrap, list, index) {
  const item = list[index];
  const arrow = (target, label, sign) =>
    target ? `<a class="icon-btn oeuvre-arrow" href="#/mes-dessins/${target.id}" aria-label="${label}">${sign}</a>` : `<span class="oeuvre-arrow"></span>`;
  wrap.innerHTML = `
    <div class="oeuvre-view">
      ${arrow(list[index - 1], "Dessin précédent", "‹")}
      <div class="oeuvre-frame"><img src="${item.thumb}" alt="${oeuvres_name(item)} colorié"></div>
      ${arrow(list[index + 1], "Dessin suivant", "›")}
    </div>
    <div class="oeuvre-name">${oeuvres_name(item)}</div>
    <div class="oeuvre-date">${oeuvres_date(item)}</div>
    <div class="oeuvre-actions" id="oeuvre-actions">
      <button type="button" class="btn btn-primary" id="oeuvre-save">💾 Enregistrer</button>
      <button type="button" class="btn btn-ghost" id="oeuvre-delete">🗑️ Décrocher</button>
    </div>
    <div class="oeuvre-actions" id="oeuvre-confirm" hidden>
      <p>Jeter ce dessin pour toujours ?</p>
      <button type="button" class="btn btn-ghost" id="oeuvre-keep">Non, je le garde</button>
      <button type="button" class="btn coloring-danger" id="oeuvre-drop">Oui, jeter</button>
    </div>`;

  // les flèches ne remplissent pas l'historique : « retour » ramène à la liste
  wrap.querySelectorAll("a.oeuvre-arrow").forEach((link) => link.addEventListener("click", (ev) => {
    ev.preventDefault();
    location.replace(link.href);
  }));

  // image en grand, préparée d'avance pour que le partage réponde tout de suite
  const canvas = document.createElement("canvas");
  oeuvres_image(item.id).then(col_loadImage).then((img) => {
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    canvas.getContext("2d").drawImage(img, 0, 0);
    wrap.querySelector(".oeuvre-frame img").src = img.src;
  }).catch(() => {});
  wrap.querySelector("#oeuvre-save").addEventListener("click", () => col_downloadCanvas(canvas, `${item.godId}-mini-olympe.png`));

  const ask = (on) => {
    wrap.querySelector("#oeuvre-actions").hidden = on;
    wrap.querySelector("#oeuvre-confirm").hidden = !on;
  };
  wrap.querySelector("#oeuvre-delete").addEventListener("click", () => ask(true));
  wrap.querySelector("#oeuvre-keep").addEventListener("click", () => ask(false));
  wrap.querySelector("#oeuvre-drop").addEventListener("click", async () => {
    try {
      await oeuvres_delete(item.id);
    } finally {
      location.replace("#/mes-dessins");
    }
  });
}
