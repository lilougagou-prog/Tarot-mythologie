// ============================================================================
// Mini Olympe — mini-jeu Retrouve les attributs
// Associer chaque carte-attribut au bon dieu : on touche un attribut, puis un
// dieu. Les cartes-attributs ne portent aucun nom et les portraits sont cadrés
// sur le visage, pour que l'image ne donne pas la réponse.
// ============================================================================

const ATTR_GODS = 6;
// decoys : attributs en trop, qui n'appartiennent à aucun dieu affiché
const ATTR_LEVELS = [
  { key: "facile", label: "Facile", decoys: 0, names: true },
  { key: "moyen", label: "Moyen", decoys: 3, names: true },
  { key: "difficile", label: "Difficile", decoys: 3, names: false },
];
const ATTR_LEVEL_KEY = "miniolympe_attributs_niveau";

// Visages en gros plan (carrés), découpés dans les portraits de la galerie sans
// montrer l'attribut. Pour ajouter un dieu : son visage dans assets/visages/, son
// attribut dans ATTRIBUTE_IMAGES (data.js), et son nom ici.
const ATTR_FACES = [
  "aphrodite", "apollon", "ares", "artemis", "athena", "circe", "demeter", "dionysos", "hades", "hecate",
  "hephaistos", "hera", "heracles", "hermes", "hestia", "hygie", "iris", "persephone", "poseidon", "zeus",
];

function renderAttributsGame(container) {
  const pool = ATTR_FACES.filter((id) => ATTRIBUTE_IMAGES[id]);
  let level = ATTR_LEVELS[1];
  try {
    level = ATTR_LEVELS.find((lv) => lv.key === localStorage.getItem(ATTR_LEVEL_KEY)) || level;
  } catch (e) {
    // pas de mémoire disponible : niveau moyen
  }
  let order = [];
  let gods = []; // dieux de la manche
  let matched = new Set();
  let selectedId = null;
  let errors = 0;
  let misses = {}; // erreurs par attribut, pour proposer un indice

  const wrap = document.createElement("section");
  wrap.className = "attr-screen";
  wrap.innerHTML = `
    <div class="attr-toolbar">
      <div class="maze-levels" id="attr-levels" role="group" aria-label="Niveau"></div>
      <div class="attr-stars" id="attr-stars" role="img"></div>
    </div>
    <p class="attr-message" id="attr-message" role="status"></p>
    <div class="attr-cards" id="attr-cards"></div>
    <div class="attr-gods" id="attr-gods"></div>
    <div class="objets-done-msg" id="attr-done" hidden>
      <p id="attr-done-text"></p>
      <button type="button" class="btn btn-primary" id="attr-next">Manche suivante ▶</button>
    </div>
  `;
  container.appendChild(wrap);

  const levelsEl = wrap.querySelector("#attr-levels");
  const cardsEl = wrap.querySelector("#attr-cards");
  const godsEl = wrap.querySelector("#attr-gods");
  const starsEl = wrap.querySelector("#attr-stars");
  const messageEl = wrap.querySelector("#attr-message");
  const doneEl = wrap.querySelector("#attr-done");

  ATTR_LEVELS.forEach((lv) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "level-btn" + (lv === level ? " selected" : "");
    btn.textContent = lv.label;
    btn.addEventListener("click", () => {
      level = lv;
      try {
        localStorage.setItem(ATTR_LEVEL_KEY, lv.key);
      } catch (e) {
        // tant pis : le niveau ne sera pas retenu
      }
      levelsEl.querySelectorAll(".level-btn").forEach((b) => b.classList.toggle("selected", b === btn));
      startRound();
    });
    levelsEl.appendChild(btn);
  });
  wrap.querySelector("#attr-next").addEventListener("click", () => {
    startRound();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  function say(text, tone) {
    messageEl.textContent = text;
    messageEl.dataset.tone = tone || "";
  }

  const starCount = () => (errors <= 1 ? 3 : errors <= 4 ? 2 : 1);

  function updateScore() {
    const stars = starCount();
    starsEl.innerHTML = [1, 2, 3].map((n) => `<span class="${n > stars ? "lost" : ""}">⭐</span>`).join("");
    starsEl.setAttribute("aria-label", `${stars} étoile${stars > 1 ? "s" : ""} sur 3`);
  }

  // on épuise tous les dieux avant d'en revoir un
  function nextGods() {
    if (order.length < ATTR_GODS) {
      const left = order;
      order = [...left, ...shuffleArray(pool.filter((id) => !left.includes(id)))];
    }
    return order.splice(0, ATTR_GODS);
  }

  function startRound() {
    matched = new Set();
    selectedId = null;
    errors = 0;
    misses = {};
    doneEl.hidden = true;
    gods = nextGods();
    const decoys = shuffleArray(pool.filter((id) => !gods.includes(id))).slice(0, level.decoys);
    updateScore();
    say(level.decoys
      ? `Touche un attribut, puis son dieu. Attention, il y a ${level.decoys} intrus !`
      : "Touche un attribut, puis le dieu à qui il appartient.");

    cardsEl.innerHTML = "";
    shuffleArray([...gods, ...decoys]).forEach((id, k) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "attr-card";
      card.dataset.godId = id;
      card.innerHTML = `<img src="${ATTRIBUTE_IMAGES[id]}" alt="Attribut ${k + 1}">`;
      card.addEventListener("click", () => onAttrClick(id, card));
      cardsEl.appendChild(card);
    });

    godsEl.innerHTML = "";
    shuffleArray(gods).forEach((id, k) => {
      const god = getGod(id);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "attr-god-card";
      card.dataset.godId = id;
      card.innerHTML = `
        <span class="attr-face"><img src="assets/visages/${id}.jpg" alt="${level.names ? "" : `Dieu mystère ${k + 1}`}"></span>
        <span class="attr-god-name">${level.names ? god.name : "?"}</span>`;
      card.addEventListener("click", () => onGodClick(id, card));
      godsEl.appendChild(card);
    });
  }

  function onAttrClick(id, card) {
    if (matched.has(id)) return;
    selectedId = id;
    cardsEl.querySelectorAll(".attr-card").forEach((c) => c.classList.toggle("selected", c === card));
    if (misses[id] >= 2) giveHint(id);
    else say("À qui appartient cet attribut ?");
  }

  // après deux erreurs sur le même attribut
  function giveHint(id) {
    if (gods.includes(id)) say(`💡 Indice : son domaine, c'est « ${getGod(id).domain} ».`, "hint");
    else say("💡 Indice : et si c'était un intrus ?", "hint");
  }

  function wiggle(card, name) {
    card.classList.add(name);
    setTimeout(() => card.classList.remove(name), 400);
  }

  function onGodClick(id, card) {
    if (matched.has(id)) return;
    if (!selectedId) {
      wiggle(card, "nudge");
      say("Touche d'abord un attribut, au-dessus.");
      return;
    }
    if (selectedId !== id) {
      errors++;
      misses[selectedId] = (misses[selectedId] || 0) + 1;
      wiggle(card, "shake");
      updateScore();
      if (misses[selectedId] >= 2) giveHint(selectedId);
      else say("Non, ce n'est pas à lui ou à elle. Essaie encore !");
      return;
    }
    const god = getGod(id);
    matched.add(id);
    selectedId = null;
    card.classList.add("matched");
    card.disabled = true;
    card.querySelector(".attr-god-name").textContent = god.name;
    const attrCard = cardsEl.querySelector(`.attr-card[data-god-id="${id}"]`);
    attrCard.classList.remove("selected");
    attrCard.classList.add("matched");
    attrCard.disabled = true;
    say(`✅ Oui ! C'est ${god.name}, ${god.title.charAt(0).toLowerCase()}${god.title.slice(1)}.`, "good");
    updateScore();
    if (matched.size === gods.length) finishRound();
  }

  function finishRound() {
    const stars = starCount();
    cardsEl.querySelectorAll(".attr-card:not(.matched)").forEach((card) => {
      card.classList.add("decoy");
      card.disabled = true;
    });
    incGameCount("attributs", [...matched]);
    confettiBurst();
    wrap.querySelector("#attr-done-text").textContent = `🎉 Bravo ! ${"⭐".repeat(stars)}${stars === 3 ? " Tu connais l'Olympe par cœur !" : ""}`;
    doneEl.hidden = false;
    doneEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  startRound();
}
