const STARTING_MINUTES = 44;
const ACTION_DURATION_MS = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 450 : 2800;

const abbreviations = [
  { short: "q", long: "que" }, { short: "m", long: "me" }, { short: "esq", long: "es que" },
  { short: "t", long: "te" }, { short: "xq", long: "porque" }, { short: "x", long: "por" },
  { short: "ns", long: "no sé" }, { short: "d", long: "de" }, { short: "n", long: "en" },
  { short: "tb", long: "también" }, { short: "vd", long: "verdad" }, { short: "qn", long: "quién" },
  { short: "xra", long: "para" },
];
const moodPoints = { music: 10, read: 8, dance: 15, nap: 12, walk: 10, call: 15, snack: 8, water: 5 };
const miniModes = [
  { id: "memory", title: "Memori de abreviaciones", description: "Encuentra las parejas de abreviación y palabra original." },
  { id: "runner", title: "Corre por las abreviaciones", description: "Salta las piedras, agáchate bajo las nubes y recoge abreviaciones." },
  { id: "research", title: "Cazaabreviaciones", description: "Localiza las palabras subrayadas en el texto y cámbialas por su abreviación." },
];
const orderPhrases = [
  ["q", "ganas", "de", "dormir"],
  ["m", "gusta", "esa", "canción"],
  ["tb", "quiero", "ir", "contigo"],
  ["ns", "qué", "hacer", "hoy"],
  ["esq", "llego", "tarde"],
];
const petChoices = [
  { id: "rose", name: "La conejita", color: "rosa" },
  { id: "mint", name: "El gatito", color: "menta" },
  { id: "lilac", name: "El ratoncito", color: "lila" },
];
const petAccessories = [
  { id: "none", label: "Sin accesorio", symbol: "" },
  { id: "flower", label: "Flor", symbol: "✿" },
  { id: "star", label: "Estrella", symbol: "✦" },
  { id: "heart", label: "Corazón", symbol: "♥" },
];
const activities = [
  { id: "music", name: "Escuchar música", minutes: 10, description: "Su canción favorita", icon: "♫", prop: "", motion: "music", message: "La habitación suena mejor.", reward: "Un ritmo pegadizo" },
  { id: "nap", name: "Echarse una siesta", minutes: 15, description: "Un descanso", icon: "Zz", prop: "Zz", motion: "sleep", message: "Un descanso también cuenta.", reward: "Una nube de sueños" },
  { id: "snack", name: "Preparar un snack", minutes: 12, description: "Algo rico para merendar", icon: "♥", prop: "", motion: "eat", message: "Mmm. Justo lo que necesitaba.", reward: "Una merienda deliciosa" },
  { id: "walk", name: "Dar un paseo", minutes: 20, description: "A tomar un poco el aire", icon: "→", prop: "", motion: "walk", message: "Qué bien sienta estirar las patitas.", reward: "Un paseo para recordar" },
  { id: "dance", name: "Bailar", minutes: 10, description: "Un baile improvisado", icon: "♪", prop: "♪", motion: "dance", message: "¡Una canción más!", reward: "Pasitos de baile nuevos" },
  { id: "read", name: "Leer un libro", minutes: 8, description: "Un capítulo más", icon: "▤", prop: "", motion: "read", message: "Shhh… está en otro mundo.", reward: "Una página favorita" },
  { id: "call", name: "Llamar a una amiga", minutes: 9, description: "Una charla que alegra", icon: "☎", prop: "☎", motion: "call", message: "Una llamada siempre acerca.", reward: "Un recuerdo compartido" },
  { id: "water", name: "Regar las plantas", minutes: 5, description: "Un poquito de agua y cariño", icon: "♧", prop: "", motion: "water", message: "Mira cómo se anima la plantita.", reward: "Un brote nuevo" },
];

const screens = {
  intro: document.querySelector("#screen-data-intro"), start: document.querySelector("#screen-start"),
  reveal: document.querySelector("#screen-reveal"), howto: document.querySelector("#screen-howto"),
  game: document.querySelector("#screen-game"), end: document.querySelector("#screen-end"),
};
const state = {
  remaining: STARTING_MINUTES, spent: 0, earned: 0, actions: [],
  counts: Object.fromEntries(activities.map((activity) => [activity.id, 0])),
  animating: false, mood: 0, streak: [], unlocked: [],
};
const $ = (selector) => document.querySelector(selector);
const activityList = $("#activity-list");
const timeValue = $("#remaining-time");
const clockValue = $("#clock-number");
const timeFill = $("#time-fill");
const progressBar = $("#time-progress");
const logItems = $("#log-items");
const pet = $("#pet-main");
const petAccessory = $("#pet-accessory");
const petStage = $("#pet-stage");
const room = $("#room");
const windowElement = $(".window");
const wallArt = $("#wall-art");
const miniDialog = $("#mini-dialog");

let memoryCards = [];
let memoryOpen = [];
let memoryMatched = 0;
let memoryMoves = 0;
let runnerFrame = 0;
let runnerLastTime = 0;
let runnerSpawn = 0;
let runnerObjects = [];
let runnerScore = 0;
let runnerLives = 3;
let runnerElapsed = 0;
let runnerJump = 0;
let runnerDuck = false;
let runnerJumpVelocity = 0;
let runnerGameInterval = null;
let selectedPetIndex = 0;
let selectedAccessoryIndex = 0;
let customPetName = "";
let moodFeedbackTimer = null;
let orderRound = 0;
let orderScore = 0;
let orderSeconds = 30;
let orderSelected = [];
let orderPhrase = [];
let orderTileOrder = [];
let orderTimer = null;
let orderFeedbackTimer = null;
let textGameScore = 0;
let textSelectedButton = null;
let audioContext = null;
let musicTimer = null;
let musicEnabled = true;
let musicStarted = false;
let musicPhraseIndex = 0;
let effectsEnabled = true;
let activeMusicTones = [];

function getAudioContext() {
  if (!audioContext) {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return null;
    audioContext = new Context();
  }
  return audioContext;
}

function softTone(frequency, startAt, duration, volume, type = "sine", channel = "effect") {
  const context = getAudioContext();
  if (!context || context.state !== "running") return;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  const peak = Math.max(volume, 0.0002);
  const releaseAt = startAt + Math.max(0.025, duration - Math.min(0.1, duration * 0.35));
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(peak, startAt + Math.min(0.07, duration * 0.3));
  gain.gain.setValueAtTime(peak, releaseAt);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(startAt);
  oscillator.stop(startAt + duration + 0.03);
  if (channel === "music") activeMusicTones.push({ oscillator, gain });
  oscillator.addEventListener("ended", () => {
    oscillator.disconnect(); gain.disconnect();
    activeMusicTones = activeMusicTones.filter((tone) => tone.oscillator !== oscillator);
  }, { once: true });
}

const songScale = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25];
const songMotifs = [
  [0,2,4,2,1,2,4,5,4,2,1,0,2,4,2,1], [0,2,3,5,4,3,2,1,0,2,4,2,1,0,1,2],
  [2,4,5,4,2,3,4,2,1,2,4,5,7,5,4,2], [0,1,2,4,2,1,0,2,3,2,1,0,1,2,0,0],
  [4,5,7,5,4,2,3,4,5,4,2,1,2,4,2,0], [1,2,4,5,4,2,1,0,2,3,4,2,1,0,1,2],
  [0,2,4,5,7,5,4,2,3,4,2,1,0,1,2,0], [2,3,4,2,1,0,1,2,4,5,4,2,1,2,0,0],
  [0,2,4,2,3,4,5,4,2,1,0,1,2,4,2,1], [4,2,3,4,5,7,5,4,2,3,4,2,1,0,2,0],
  [1,2,4,2,0,1,2,4,5,4,2,1,0,1,2,0], [0,4,5,4,2,3,4,5,7,5,4,2,1,2,1,0],
  [2,4,2,1,0,2,4,5,4,2,3,4,2,1,0,0], [0,1,2,3,4,2,1,0,2,4,5,4,2,1,2,0],
  [4,5,4,2,3,4,5,7,5,4,2,1,2,4,2,1], [0,2,3,4,2,1,0,1,2,4,5,4,2,1,0,0],
];
const songChords = [130.81, 98, 110, 87.31];

function playSongPhrase() {
  if (!musicEnabled || !musicStarted) return;
  const context = getAudioContext();
  if (!context || context.state !== "running") return;
  const now = context.currentTime + 0.04;
  const motif = songMotifs[musicPhraseIndex];
  const octave = musicPhraseIndex % 4 === 2 ? 2 : 1;
  const chord = songChords[Math.floor(musicPhraseIndex / 4) % songChords.length];
  musicPhraseIndex = (musicPhraseIndex + 1) % songMotifs.length;
  motif.forEach((degree, index) => {
    const at = now + index * 0.48;
    const frequency = songScale[degree] * octave;
    softTone(frequency, at, 0.72, 0.0038, "sine", "music");
    if (index % 4 === 0) {
      softTone(chord, at, 1.8, 0.0007, "sine", "music");
      softTone(chord * 1.5, at, 1.4, 0.00035, "sine", "music");
    }
  });
}

async function startSongAfterGesture() {
  if (!musicEnabled || musicStarted) return;
  const context = getAudioContext();
  if (!context) return;
  try { await context.resume(); } catch { return; }
  if (!musicEnabled || context.state !== "running") return;
  musicStarted = true;
  musicPhraseIndex = 0;
  playSongPhrase();
  musicTimer = window.setInterval(playSongPhrase, 7900);
}

function setMusicEnabled(enabled) {
  musicEnabled = enabled;
  const button = $("#music-toggle");
  button.setAttribute("aria-pressed", String(enabled));
  button.setAttribute("aria-label", enabled ? "Desactivar música relajante" : "Activar música relajante");
  button.title = enabled ? "Música relajante activada" : "Activar música relajante";
  if (enabled) startSongAfterGesture();
  else {
    window.clearInterval(musicTimer);
    musicTimer = null;
    musicStarted = false;
    const context = getAudioContext();
    if (context?.state === "running") {
      const now = context.currentTime;
      activeMusicTones.forEach(({ oscillator, gain }) => {
        gain.gain.cancelScheduledValues(now);
        gain.gain.setTargetAtTime(0.0001, now, 0.035);
        try { oscillator.stop(now + 0.18); } catch { /* el tono ya estaba terminando */ }
      });
      activeMusicTones = [];
    }
  }
}

function softNoise(startAt, duration, volume, filterType, cutoff) {
  const context = getAudioContext();
  if (!context || context.state !== "running") return;
  const length = Math.ceil(context.sampleRate * duration);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  source.buffer = buffer;
  filter.type = filterType;
  filter.frequency.value = cutoff;
  gain.gain.setValueAtTime(volume, startAt);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  source.connect(filter); filter.connect(gain); gain.connect(context.destination);
  source.start(startAt); source.stop(startAt + duration + 0.02);
  source.addEventListener("ended", () => { source.disconnect(); filter.disconnect(); gain.disconnect(); }, { once: true });
}

function playActionSound(activityId = "") {
  if (!effectsEnabled) return;
  const context = getAudioContext();
  if (!context || context.state !== "running") return;
  const now = context.currentTime + 0.02;
  if (activityId === "snack") {
    [0, 0.2, 0.42].forEach((delay, index) => { softNoise(now + delay, 0.11, 0.018, "lowpass", 700); softTone(index % 2 ? 145 : 190, now + delay, 0.13, 0.014); });
  } else if (activityId === "nap") {
    [0, 0.48].forEach((delay, index) => softTone(index ? 112 : 145, now + delay, 0.42, 0.025, "triangle"));
  } else if (activityId === "dance" || activityId === "music") {
    [523.25, 659.25, 783.99, 659.25, 880].forEach((frequency, index) => softTone(frequency, now + index * 0.16, 0.21, 0.019, "triangle"));
  } else if (activityId === "read") {
    softNoise(now, 0.24, 0.016, "highpass", 1200);
    softNoise(now + 0.32, 0.2, 0.013, "highpass", 1500);
  } else if (activityId === "water") {
    softNoise(now, 0.42, 0.012, "highpass", 850);
    [784, 988, 1174].forEach((frequency, index) => softTone(frequency, now + index * 0.16, 0.25, 0.009));
  } else if (activityId === "walk") {
    [1568, 1975, 1760, 2349].forEach((frequency, index) => softTone(frequency, now + index * 0.2, 0.18, 0.014, "sine"));
  } else if (activityId === "call") {
    [330, 392, 294, 370, 330, 440].forEach((frequency, index) => softTone(frequency, now + index * 0.19, 0.14, 0.011, "triangle"));
  } else if (activityId === "reward") {
    [659.25, 783.99, 987.77].forEach((frequency, index) => softTone(frequency, now + index * 0.14, 0.32, 0.022, "sine"));
  }
}

function playGameEffect(effectId) {
  if (!effectsEnabled) return;
  const context = getAudioContext();
  if (!context || context.state !== "running") return;
  const now = context.currentTime + 0.015;
  if (effectId === "flip") {
    softNoise(now, 0.07, 0.006, "highpass", 1800);
    softTone(660, now, 0.09, 0.004, "sine");
  } else if (effectId === "match" || effectId === "correct") {
    [587.33, 783.99, 987.77].forEach((frequency, index) => softTone(frequency, now + index * 0.085, 0.2, 0.008, "sine"));
  } else if (effectId === "miss") {
    softTone(293.66, now, 0.16, 0.004, "sine");
  } else if (effectId === "jump") {
    softNoise(now, 0.12, 0.005, "lowpass", 900);
    softTone(440, now, 0.13, 0.004, "sine");
  } else if (effectId === "duck") {
    softTone(392, now, 0.12, 0.0035, "sine");
    softTone(329.63, now + 0.07, 0.14, 0.003, "sine");
  } else if (effectId === "collect") {
    [659.25, 880].forEach((frequency, index) => softTone(frequency, now + index * 0.075, 0.17, 0.007, "sine"));
  } else if (effectId === "hit") {
    softNoise(now, 0.1, 0.004, "lowpass", 450);
    softTone(220, now, 0.12, 0.003, "sine");
  }
}

$("#music-toggle").setAttribute("aria-pressed", "true");
$("#music-toggle").setAttribute("aria-label", "Desactivar música relajante");
$("#music-toggle").title = "Música relajante activada";
document.addEventListener("pointerdown", () => startSongAfterGesture(), { once: true, capture: true });
$("#music-toggle").addEventListener("click", () => setMusicEnabled(!musicEnabled));
$("#sfx-toggle").addEventListener("click", (event) => {
  effectsEnabled = !effectsEnabled;
  event.currentTarget.setAttribute("aria-pressed", String(effectsEnabled));
  event.currentTarget.setAttribute("aria-label", effectsEnabled ? "Desactivar efectos de sonido" : "Activar efectos de sonido");
  event.currentTarget.title = effectsEnabled ? "Efectos de sonido activados" : "Efectos de sonido desactivados";
});

function renderPetChoices() {
  const parcel = (choice, index) => `<button type="button" class="parcel-choice${index === selectedPetIndex ? " is-selected" : ""}" data-pet-index="${index}" data-variant="${choice.id}" aria-label="Elegir caja: ${choice.name}" aria-pressed="${index === selectedPetIndex}"><span class="parcel"><span class="parcel-lid"></span><span class="parcel-box"><span class="parcel-ribbon"></span><span class="parcel-bow">✦</span></span></span></button>`;
  $("#parcel-track").innerHTML = petChoices.map(parcel).join("");
  $("#parcel-track").querySelectorAll("[data-pet-index]").forEach((button) => button.addEventListener("click", () => setPetChoice(Number(button.dataset.petIndex))));
  setPetChoice(selectedPetIndex);
}

function setPetChoice(index) {
  selectedPetIndex = (index + petChoices.length) % petChoices.length;
  const selected = petChoices[selectedPetIndex];
  document.querySelectorAll(".parcel-choice").forEach((button, buttonIndex) => {
    button.classList.toggle("is-selected", buttonIndex === selectedPetIndex);
    button.setAttribute("aria-pressed", String(buttonIndex === selectedPetIndex));
    const position = (buttonIndex - selectedPetIndex + petChoices.length) % petChoices.length;
    button.dataset.position = position === 0 ? "center" : position === 1 ? "right" : "left";
  });
  pet.setAttribute("aria-label", customPetName.trim() || selected.name);
  const revealPet = $("#reveal-pet");
  revealPet.dataset.pet = selected.id;
  revealPet.className = `pet pet-reveal pet-skin-${selected.id}`;
  revealPet.setAttribute("aria-label", customPetName.trim() || selected.name);
  const howtoPet = $("#howto-pet");
  howtoPet.dataset.pet = selected.id;
  howtoPet.className = `pet pet-idle pet-skin-${selected.id}`;
  howtoPet.setAttribute("aria-label", customPetName.trim() || selected.name);
  updatePetPersonalization();
}

function updatePetPersonalization() {
  const selectedPet = petChoices[selectedPetIndex];
  const accessory = petAccessories[selectedAccessoryIndex];
  const name = customPetName.trim() || selectedPet.name;
  $("#howto-pet-name").textContent = name;
  $("#pet-name-tag").textContent = name;
  $("#accessory-name").textContent = accessory.label;
  [pet, $("#reveal-pet"), $("#howto-pet")].forEach((character) => {
    character.dataset.accessory = accessory.id;
    character.setAttribute("aria-label", name);
    const decoration = character.querySelector(".pet-personal-accessory");
    if (decoration) decoration.textContent = accessory.symbol;
  });
}

function changeAccessory(step) {
  selectedAccessoryIndex = (selectedAccessoryIndex + step + petAccessories.length) % petAccessories.length;
  updatePetPersonalization();
}

function showScreen(name) {
  Object.entries(screens).forEach(([key, screen]) => {
    const visible = key === name;
    screen.hidden = !visible;
    screen.classList.toggle("is-visible", visible);
  });
  document.body.classList.toggle("is-playing", name === "game");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function returnToStart() {
  closeMiniGame();
  document.querySelectorAll(".parcel-opening").forEach((parcel) => parcel.classList.remove("parcel-opening"));
  showScreen("start");
}

function updateMoodUI() {
  $("#mood-value").textContent = state.mood;
  $("#mood-fill").style.width = `${state.mood}%`;
  $("#mood-progress").setAttribute("aria-valuenow", String(state.mood));
  const label = state.mood === 0 ? "Conociéndonos" : state.mood < 20 ? "Tranquila" : state.mood < 50 ? "A gusto" : state.mood < 80 ? "Contenta" : state.mood < 100 ? "Con ganas de bailar" : "Felicísima";
  $("#mood-state").textContent = label;
}

function showMoodFeedback(message) {
  const feedback = $("#mood-feedback");
  feedback.textContent = message;
  feedback.classList.remove("is-active");
  void feedback.offsetWidth;
  feedback.classList.add("is-active");
  window.clearTimeout(moodFeedbackTimer);
  moodFeedbackTimer = window.setTimeout(() => feedback.classList.remove("is-active"), 1700);
}

function addMinutes(amount) {
  state.remaining += amount;
  state.earned += amount;
  updateGameUI();
}

function awardMood(amount) {
  const before = state.mood;
  state.mood = Math.min(100, state.mood + amount);
  const gained = state.mood - before;
  let rewardMessage = "";
  [50, 100].forEach((level) => {
    if (before < level && state.mood >= level && !state.unlocked.includes(level)) {
      state.unlocked.push(level);
      const trinket = document.createElement("span");
      trinket.className = "wall-art-item mood-reward";
      trinket.title = level === 50 ? "Felicidad 50 · una estrella para la habitación" : "Felicidad 100 · un corazón para la habitación";
      trinket.textContent = level === 50 ? "✦" : "♡";
      wallArt.append(trinket);
      rewardMessage = level === 50 ? "¡Nueva estrella!" : "¡Nuevo corazón!";
    }
  });
  updateMoodUI();
  if (gained > 0) showMoodFeedback(rewardMessage ? `+${gained} · ${rewardMessage}` : `+${gained} felicidad`);
}

function renderActivities() {
  const leftRail = ["music", "snack", "dance", "call"];
  const rightRail = ["nap", "walk", "read", "water"];
  const makeButton = (id) => {
    const activity = activities.find((item) => item.id === id);
    return `<button class="activity-card" type="button" data-activity="${activity.id}" aria-label="${activity.name}, cuesta ${activity.minutes} minutos"><span class="activity-icon" aria-hidden="true">${activity.icon}</span><span class="activity-meta"><span class="activity-name">${activity.name}</span><span class="activity-description">${activity.description}</span></span><span class="activity-cost">−${activity.minutes} min</span><span class="activity-times" data-count-for="${activity.id}"></span></button>`;
  };
  activityList.innerHTML = `<div class="activity-rail activity-rail-left">${leftRail.map(makeButton).join("")}</div><div class="activity-rail activity-rail-right">${rightRail.map(makeButton).join("")}</div>`;
  activityList.querySelectorAll("[data-activity]").forEach((button) => button.addEventListener("click", () => chooseActivity(button.dataset.activity)));
}

function resetGame() {
  state.remaining = STARTING_MINUTES;
  state.spent = 0;
  state.earned = 0;
  state.actions = [];
  state.counts = Object.fromEntries(activities.map((activity) => [activity.id, 0]));
  state.animating = false;
  state.mood = 0;
  state.streak = [];
  state.unlocked = [];
  pet.className = `pet pet-idle pet-skin-${petChoices[selectedPetIndex].id}`;
  petAccessory.textContent = "";
  if (petStage.parentElement !== room) room.insertBefore(petStage, $(".room-floor-label"));
  room.className = "room";
  wallArt.innerHTML = "";
  $("#plant-pot").classList.remove("has-plant");
  renderActivities();
  updateGameUI();
  renderLog();
}

function updateGameUI() {
  timeValue.textContent = state.remaining;
  clockValue.textContent = state.remaining;
  timeFill.style.width = `${Math.min(100, (state.remaining / Math.max(STARTING_MINUTES, state.remaining)) * 100)}%`;
  progressBar.setAttribute("aria-valuemax", String(Math.max(STARTING_MINUTES, state.remaining)));
  progressBar.setAttribute("aria-valuenow", String(state.remaining));
  activityList.querySelectorAll("[data-activity]").forEach((button) => {
    const activity = activities.find((item) => item.id === button.dataset.activity);
    button.disabled = state.animating || state.remaining < activity.minutes;
    button.classList.toggle("used", state.counts[activity.id] > 0);
    button.querySelector(`[data-count-for="${activity.id}"]`).textContent = state.counts[activity.id] > 0 ? `×${state.counts[activity.id]}` : "";
  });
  const plans = state.actions.length;
  $("#plan-count").textContent = `${plans} ${plans === 1 ? "plan" : "planes"}`;
  $("#log-total").textContent = String(plans);
  $("#open-minigame").disabled = state.animating;
  updateMoodUI();
}

function renderLog() {
  if (!state.actions.length) { logItems.innerHTML = '<p class="log-empty">Todavía no hay ningún plan.</p>'; return; }
  const grouped = new Map();
  state.actions.forEach(({ activity }) => grouped.set(activity.id, (grouped.get(activity.id) || 0) + 1));
  logItems.innerHTML = [...grouped.entries()].map(([id, count]) => {
    const activity = activities.find((item) => item.id === id);
    return `<span class="log-chip">${activity.icon} ${activity.name} ×${count}</span>`;
  }).join("");
}

function addRoomReward(activity) {
  let item = wallArt.querySelector(`[data-reward="${activity.id}"]`);
  if (!item) {
    item = document.createElement("span");
    item.className = "wall-art-item";
    item.dataset.reward = activity.id;
    item.title = activity.reward;
    item.textContent = activity.icon;
    wallArt.append(item);
  } else item.textContent = `${activity.icon}${state.counts[activity.id]}`;
  if (activity.id === "water") $("#plant-pot").classList.add("has-plant");
}

function chooseActivity(id) {
  if (state.animating) return;
  const activity = activities.find((item) => item.id === id);
  if (!activity || state.remaining < activity.minutes) return;
  playActionSound(activity.id);
  state.remaining -= activity.minutes;
  state.spent += activity.minutes;
  state.counts[id] += 1;
  state.actions.push({ activity, index: state.actions.length + 1 });
  state.animating = true;
  const repeatCount = state.counts[id] - 1;
  const moodGain = Math.max(1, Math.round(moodPoints[id] / (1 + repeatCount * 0.6)));
  awardMood(moodGain);
  state.streak.push(id);
  state.streak = state.streak.slice(-3);
  if (state.streak.length === 3 && new Set(state.streak).size === 3) {
    state.streak = [];
    awardMood(5);
    addMinutes(5);
    showMoodFeedback("¡Plan variado! +5 min");
  }
  const motionClasses = ["pet-dance", "pet-bounce", "pet-sleep", "pet-read", "pet-play", "pet-music", "pet-eat", "pet-walk", "pet-call", "pet-water"];
  pet.classList.remove(...motionClasses);
  pet.classList.add("pet-action", `pet-${activity.motion}`);
  pet.setAttribute("aria-label", `${customPetName.trim() || petChoices[selectedPetIndex].name}: ${activity.name.toLowerCase()}`);
  petAccessory.textContent = activity.prop;
  room.classList.remove("action-nap", "action-walk", "action-water");
  if (["nap", "walk", "water"].includes(activity.id)) room.classList.add(`action-${activity.id}`);
  if (activity.id === "walk") windowElement.append(petStage);
  if (activity.id === "water") $("#plant-pot").classList.add("is-growing");
  addRoomReward(activity);
  updateGameUI();
  renderLog();
  window.setTimeout(() => {
    pet.className = `pet pet-idle pet-skin-${petChoices[selectedPetIndex].id}`;
    pet.setAttribute("aria-label", "La mascota");
    room.classList.remove("action-nap", "action-walk", "action-water");
    $("#plant-pot").classList.remove("is-growing");
    if (petStage.parentElement !== room) room.insertBefore(petStage, $(".room-floor-label"));
    petAccessory.textContent = "";
    state.animating = false;
    updateGameUI();
  }, ACTION_DURATION_MS);
}

function finishGame() {
  const grouped = new Map();
  state.actions.forEach(({ activity }) => {
    const item = grouped.get(activity.id) || { activity, count: 0, minutes: 0 };
    item.count += 1; item.minutes += activity.minutes; grouped.set(activity.id, item);
  });
  const rows = [...grouped.values()];
  $("#recap-count").textContent = `${state.actions.length} ${state.actions.length === 1 ? "PLAN" : "PLANES"}`;
  $("#spent-time").textContent = state.spent;
  $("#recap-list").innerHTML = rows.length ? rows.map(({ activity, count, minutes }) => `<div class="recap-row"><span>${activity.icon} &nbsp;${activity.name} ×${count}</span><span>${minutes} min</span></div>`).join("") : '<p class="recap-empty">Aún no habíais elegido ningún plan.</p>';
  $("#leftover-note").hidden = !state.remaining;
  if (state.remaining) $("#leftover-note").textContent = `Quedaban ${state.remaining} min, pero no alcanzaban para otro plan.`;
  $("#end-copy").textContent = "Has ahorrado tiempo escribiendo. Ahora tienes tiempo para vivir otras cosas.";
  $("#recap-mood").textContent = `FELICIDAD FINAL: ${state.mood}/100 · MINUTOS GANADOS: ${state.earned}.`;
  showScreen("end");
}

function renderMiniModes() {
  $("#mini-modes").innerHTML = miniModes.map((mode) => `<button type="button" class="mini-mode" data-mode="${mode.id}"><strong>${mode.title}</strong><span>${mode.description}</span></button>`).join("");
  $("#mini-modes").querySelectorAll("[data-mode]").forEach((button) => button.addEventListener("click", () => startMiniGame(button.dataset.mode)));
}

function stopRunner() {
  if (runnerGameInterval) window.clearInterval(runnerGameInterval);
  runnerGameInterval = null;
  if (runnerFrame) window.cancelAnimationFrame(runnerFrame);
  runnerFrame = 0;
  runnerDuck = false;
}

function closeMiniGame() {
  stopRunner();
  stopOrderGame();
  $("#text-game").hidden = true;
  if (miniDialog.open) miniDialog.close();
}

function showMiniMenu() {
  stopRunner();
  stopOrderGame();
  $("#memory-board").hidden = true;
  $("#runner-game").hidden = true;
  $("#order-game").hidden = true;
  $("#text-game").hidden = true;
  $("#mini-result").hidden = true;
  $("#mini-return").hidden = true;
  $("#finish-game-from-menu").hidden = false;
  $("#mini-modes").hidden = false;
  $("#mini-title").textContent = "Gana minutos";
  $("#mini-description").textContent = "Elige un minijuego. Puedes volver a jugar para ganar más minutos.";
  renderMiniModes();
}

function openMiniGame() {
  showMiniMenu();
  if (!miniDialog.open) miniDialog.showModal();
}

function startMiniGame(modeId) {
  const mode = miniModes.find((item) => item.id === modeId);
  if (!mode) return;
  $("#mini-title").textContent = mode.title;
  $("#mini-description").textContent = mode.description;
  $("#mini-modes").hidden = true;
  $("#mini-result").hidden = true;
  $("#mini-return").hidden = false;
  $("#finish-game-from-menu").hidden = true;
  $("#memory-board").hidden = true;
  $("#runner-game").hidden = true;
  $("#order-game").hidden = true;
  $("#text-game").hidden = true;
  if (modeId === "memory") startMemoryGame();
  if (modeId === "runner") startRunnerGame();
  if (modeId === "research") startTextGame();
}

function startMemoryGame() {
  const pairs = [...abbreviations].sort(() => Math.random() - 0.5).slice(0, 8);
  memoryCards = pairs.flatMap((pair, id) => [{ pair: id, text: pair.short }, { pair: id, text: pair.long }]).sort(() => Math.random() - 0.5);
  memoryOpen = [];
  memoryMatched = 0;
  memoryMoves = 0;
  const board = $("#memory-board");
  board.innerHTML = `<div class="memory-score"><span id="memory-pairs">0 / 8 parejas</span><span id="memory-moves">0 intentos</span></div><div class="memory-grid">${memoryCards.map((card, index) => `<button class="memory-card" type="button" data-card="${index}" aria-label="Carta oculta"><span class="memory-back">✦</span><span class="memory-front">${card.text}</span></button>`).join("")}</div>`;
  board.hidden = false;
  board.querySelectorAll("[data-card]").forEach((button) => button.addEventListener("click", () => flipMemoryCard(Number(button.dataset.card))));
}

function startTextGame() {
  textGameScore = 0;
  textSelectedButton = null;
  const phrase = $("#research-passage");
  phrase.innerHTML = `En una conversación cotidiana, <button class="shortenable-word" type="button" data-abbr="q" data-original="que">que</button> cada palabra parezca pequeña no significa que no importe. Cuando <button class="shortenable-word" type="button" data-abbr="m" data-original="me">me</button> cuentas algo, <button class="shortenable-word" type="button" data-abbr="t" data-original="te">te</button> leo con atención; si respondo <button class="shortenable-word" type="button" data-abbr="xq" data-original="porque">porque</button> <button class="shortenable-word" type="button" data-abbr="tb" data-original="también">también</button> tengo algo que decir, las frases se enlazan. A veces escribimos <button class="shortenable-word" type="button" data-abbr="x" data-original="por">por</button> costumbre; otras, <button class="shortenable-word" type="button" data-abbr="ns" data-original="no sé">no sé</button> cómo resumir lo que pensamos. <button class="shortenable-word" type="button" data-abbr="esq" data-original="es que">Es que</button> las abreviaciones aparecen <button class="shortenable-word" type="button" data-abbr="n" data-original="en">en</button> mensajes breves y dejan pistas sobre la forma <button class="shortenable-word" type="button" data-abbr="d" data-original="de">de</button> comunicarnos. ¿<button class="shortenable-word" type="button" data-abbr="qn" data-original="quién">Quién</button> abrevia, cuándo y con qué intención? Esa es la pregunta que guía esta investigación. Las formas estudiadas, <button class="shortenable-word" type="button" data-abbr="vd" data-original="verdad">verdad</button>, se comparan con su expresión completa <button class="shortenable-word" type="button" data-abbr="xra" data-original="para">para</button> observar cuántas letras se ahorran.`;
  const suggestions = $("#abbreviation-options");
  suggestions.innerHTML = abbreviations.map(({ short, long }) => `<option value="${short}" label="${short} · ${long}"></option>`).join("");
  $("#text-progress").textContent = "0 / 13 abreviaciones";
  $("#text-feedback").textContent = "";
  $("#text-editor").hidden = true;
  $("#text-answer").value = "";
  $("#text-game").hidden = false;
  phrase.querySelectorAll("[data-abbr]").forEach((button) => button.addEventListener("click", () => {
    textSelectedButton = button;
    $("#text-selected-word").textContent = button.dataset.original;
    $("#text-answer").value = "";
    $("#text-feedback").textContent = "";
    $("#text-editor").hidden = false;
    $("#text-answer").focus();
  }));
}

function checkTextAbbreviation() {
  if (!textSelectedButton) return;
  const answer = $("#text-answer").value.trim().toLowerCase();
  if (answer !== textSelectedButton.dataset.abbr) {
    $("#text-feedback").textContent = "Prueba otra forma del inventario de abreviaciones.";
    return;
  }
  textSelectedButton.textContent = textSelectedButton.dataset.abbr;
  playGameEffect("correct");
  textSelectedButton.classList.add("is-shortened");
  textSelectedButton.disabled = true;
  textGameScore += 1;
  $("#text-progress").textContent = `${textGameScore} / 13 abreviaciones`;
  $("#text-feedback").textContent = "¡Bien! Has encontrado una forma abreviada.";
  $("#text-editor").hidden = true;
  textSelectedButton = null;
  if (textGameScore === 13) finishMiniGame(6, "Has identificado las trece abreviaciones del texto.", "¡Texto descifrado!");
}

function flipMemoryCard(index) {
  const button = $(`[data-card="${index}"]`);
  if (!button || button.classList.contains("flipped") || button.classList.contains("matched") || memoryOpen.length === 2) return;
  button.classList.add("flipped");
  playGameEffect("flip");
  button.setAttribute("aria-label", memoryCards[index].text);
  memoryOpen.push({ index, pair: memoryCards[index].pair });
  if (memoryOpen.length < 2) return;
  memoryMoves += 1;
  $("#memory-moves").textContent = `${memoryMoves} intentos`;
  const [first, second] = memoryOpen;
  if (first.pair === second.pair) {
    playGameEffect("match");
    memoryOpen.forEach(({ index: matchedIndex }) => $(`[data-card="${matchedIndex}"]`).classList.add("matched"));
    memoryOpen = [];
    memoryMatched += 1;
    $("#memory-pairs").textContent = `${memoryMatched} / 8 parejas`;
    if (memoryMatched === 8) finishMiniGame(8, "Has emparejado las ocho abreviaciones con sus palabras originales.", "¡Memori completado!");
    return;
  }
  playGameEffect("miss");
  window.setTimeout(() => {
    memoryOpen.forEach(({ index: missed }) => {
      const missedCard = $(`[data-card="${missed}"]`);
      missedCard.classList.remove("flipped");
      missedCard.setAttribute("aria-label", "Carta oculta");
    });
    memoryOpen = [];
  }, 850);
}

function stopOrderGame() {
  window.clearInterval(orderTimer);
  window.clearTimeout(orderFeedbackTimer);
  orderTimer = null;
  orderFeedbackTimer = null;
}

function startOrderGame() {
  stopOrderGame();
  orderRound = 0;
  orderScore = 0;
  orderSeconds = 30;
  $("#order-game").hidden = false;
  presentOrderRound();
  updateOrderHud();
  orderTimer = window.setInterval(() => {
    orderSeconds = Math.max(0, orderSeconds - 1);
    updateOrderHud();
    if (orderSeconds === 0) finishOrderGame();
  }, 1000);
}

function updateOrderHud() {
  $("#order-round").textContent = `MENSAJE ${Math.min(orderRound + 1, orderPhrases.length)} / ${orderPhrases.length}`;
  $("#order-time").textContent = `${orderSeconds} s`;
  $("#order-score").textContent = `${orderScore} / ${orderPhrases.length}`;
}

function presentOrderRound() {
  orderPhrase = orderPhrases[orderRound];
  orderSelected = [];
  orderTileOrder = orderPhrase.map((_, index) => index).sort(() => Math.random() - 0.5);
  $("#order-feedback").textContent = "";
  renderOrderTiles();
  updateOrderHud();
}

function renderOrderTiles() {
  const answer = $("#order-answer");
  answer.innerHTML = orderSelected.length ? orderSelected.map((tokenIndex, position) => `<button type="button" class="order-word is-chosen" data-remove-order="${position}" aria-label="Quitar ${orderPhrase[tokenIndex]}">${orderPhrase[tokenIndex]}</button>`).join("") : '<span class="order-placeholder">Tu mensaje aparecerá aquí</span>';
  answer.querySelectorAll("[data-remove-order]").forEach((button) => button.addEventListener("click", () => {
    orderSelected.splice(Number(button.dataset.removeOrder), 1);
    renderOrderTiles();
  }));
  const tiles = $("#order-tiles");
  tiles.innerHTML = orderTileOrder.map((tokenIndex) => `<button type="button" class="order-word" data-order-token="${tokenIndex}" ${orderSelected.includes(tokenIndex) ? "disabled" : ""}>${orderPhrase[tokenIndex]}</button>`).join("");
  tiles.querySelectorAll("[data-order-token]").forEach((button) => button.addEventListener("click", () => {
    const tokenIndex = Number(button.dataset.orderToken);
    if (!orderSelected.includes(tokenIndex)) orderSelected.push(tokenIndex);
    renderOrderTiles();
  }));
}

function finishOrderGame() {
  if (!orderTimer && $("#order-game").hidden) return;
  stopOrderGame();
  const minutes = orderScore ? Math.min(5, Math.max(2, orderScore)) : 0;
  const title = orderScore >= 4 ? "¡Mensaje reconstruido!" : "Reto completado";
  const message = `Has ordenado ${orderScore} de ${orderPhrases.length} mensajes usando abreviaciones.`;
  finishMiniGame(minutes, message, title);
}

function advanceOrderRound() {
  orderRound += 1;
  if (orderRound >= orderPhrases.length) {
    finishOrderGame();
    return;
  }
  presentOrderRound();
}

function checkOrderMessage() {
  if (orderSelected.length !== orderPhrase.length) {
    $("#order-feedback").textContent = "Usa todas las piezas para completar el mensaje.";
    return;
  }
  const isCorrect = orderSelected.every((tokenIndex, position) => tokenIndex === position);
  if (isCorrect) {
    orderScore += 1;
    updateOrderHud();
    $("#order-feedback").textContent = "¡Así tiene sentido!";
    window.clearTimeout(orderFeedbackTimer);
    orderFeedbackTimer = window.setTimeout(advanceOrderRound, 600);
  } else {
    $("#order-feedback").textContent = "Prueba otro orden; puedes tocar una pieza para quitarla.";
  }
}

function undoOrderMessage() {
  orderSelected.pop();
  renderOrderTiles();
}

function startRunnerGame() {
  runnerScore = 0; runnerLives = 3; runnerJump = 0; runnerDuck = false;
  runnerJumpVelocity = 0; runnerSpawn = 0; runnerObjects = []; runnerLastTime = 0; runnerElapsed = 0;
  $("#runner-game").hidden = false;
  updateRunnerHUD();
  runnerGameInterval = window.setInterval(() => {
    runnerElapsed += 1;
    updateRunnerHUD();
  }, 1000);
  if (runnerLives > 0 && !$("#runner-game").hidden) runnerFrame = window.requestAnimationFrame(drawRunnerFrame);
}

function updateRunnerHUD() {
  $("#runner-time").textContent = `Nivel ${Math.floor(runnerElapsed / 12) + 1}`;
  $("#runner-score").textContent = `${runnerScore} abreviaciones`;
  $("#runner-lives").textContent = `${"♥ ".repeat(runnerLives)}${"♡ ".repeat(3 - runnerLives)}`.trim();
}

function drawRunnerFrame(timestamp) {
  if ($("#runner-game").hidden || runnerLives <= 0) return;
  const canvas = $("#runner-canvas");
  const ctx = canvas.getContext("2d");
  const dt = runnerLastTime ? Math.min(35, timestamp - runnerLastTime) : 16;
  runnerLastTime = timestamp;
  const scale = dt / 16;
  const ground = 265;
  const playerX = 105;
  runnerSpawn += dt;
  const spawnInterval = Math.max(520, 1450 - runnerElapsed * 16);
  if (runnerSpawn > spawnInterval) {
    runnerSpawn = 0;
    const draw = Math.random();
    const type = draw < .3 ? "cloud" : draw < .6 ? "stone" : "word";
    const word = abbreviations[Math.floor(Math.random() * abbreviations.length)].short;
    runnerObjects.push({ type, x: canvas.width + 10, y: type === "cloud" ? ground - 65 : type === "word" ? ground - 52 - Math.random() * 20 : ground - 34, word, hit: false });
  }
  if (runnerJump > 0 || runnerJumpVelocity > 0) {
    runnerJump += runnerJumpVelocity * scale;
    runnerJumpVelocity -= .72 * scale;
    if (runnerJump <= 0) { runnerJump = 0; runnerJumpVelocity = 0; }
  }
  const runnerSpeed = 4.1 + runnerElapsed * .16;
  runnerObjects.forEach((object) => { object.x -= runnerSpeed * scale; });
  runnerObjects = runnerObjects.filter((object) => object.x > -70);

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#dff8ff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#c2ef95"; ctx.fillRect(0, ground, canvas.width, canvas.height - ground);
  ctx.fillStyle = "#8e6682"; ctx.fillRect(0, ground, canvas.width, 7);
  for (let x = 25; x < canvas.width; x += 155) {
    const cloudX = (x - timestamp * .025 + canvas.width) % canvas.width;
    ctx.fillStyle = "#fff"; ctx.fillRect(cloudX, 48, 48, 16); ctx.fillRect(cloudX + 11, 38, 29, 13);
  }
  const playerHeight = runnerDuck ? 27 : 49;
  const playerY = ground - playerHeight - runnerJump;
  runnerObjects.forEach((object) => {
    if (object.collected) return;
    if (object.type === "cloud") {
      ctx.fillStyle = "#fff"; ctx.fillRect(object.x, object.y, 52, 23); ctx.fillRect(object.x + 10, object.y - 10, 28, 17); ctx.fillStyle = "#bcebe6"; ctx.fillRect(object.x + 9, object.y + 21, 33, 3);
    } else if (object.type === "stone") {
      ctx.fillStyle = "#9e7b90"; ctx.fillRect(object.x, object.y + 9, 40, 25); ctx.fillRect(object.x + 8, object.y, 24, 11); ctx.fillStyle = "#c49eaa"; ctx.fillRect(object.x + 8, object.y + 9, 10, 5);
    } else {
      ctx.fillStyle = "#fff2a8"; ctx.fillRect(object.x - 3, object.y - 3, 48, 34); ctx.strokeStyle = "#d68591"; ctx.lineWidth = 3; ctx.strokeRect(object.x - 3, object.y - 3, 48, 34); ctx.fillStyle = "#244e5b"; ctx.font = "bold 17px Menlo, monospace"; ctx.textAlign = "center"; ctx.fillText(object.word, object.x + 21, object.y + 20);
    }
    const objectWidth = object.type === "word" ? 42 : 52;
    const objectHeight = object.type === "stone" ? 34 : 24;
    if (!object.hit && object.x < playerX + 38 && object.x + objectWidth > playerX && object.y < playerY + playerHeight && object.y + objectHeight > playerY) {
      object.hit = true;
      if (object.type === "word") { object.collected = true; runnerScore += 1; playGameEffect("collect"); addMinutes(1); updateRunnerHUD(); }
      else { runnerLives = Math.max(0, runnerLives - 1); playGameEffect("hit"); updateRunnerHUD(); if (runnerLives === 0) endRunner("¡Vaya carrera!"); }
    }
  });
  ctx.fillStyle = "#d98e98"; ctx.fillRect(playerX, playerY, 34, playerHeight);
  ctx.fillStyle = "#70445f"; ctx.fillRect(playerX - 4, playerY - 5, 10, 9); ctx.fillRect(playerX + 26, playerY - 5, 10, 9);
  ctx.fillStyle = "#352a49"; ctx.fillRect(playerX + 8, playerY + 12, 4, 5); ctx.fillRect(playerX + 23, playerY + 12, 4, 5);
  ctx.fillStyle = "#f6c4b0"; ctx.fillRect(playerX + 4, playerY + playerHeight - 7, 7, 4); ctx.fillRect(playerX + 24, playerY + playerHeight - 7, 7, 4);
  if (runnerLives > 0 && !$("#runner-game").hidden) runnerFrame = window.requestAnimationFrame(drawRunnerFrame);
}

function endRunner(title) {
  stopRunner();
  showMiniResult(runnerScore, `Has recogido ${runnerScore} abreviaciones y esos minutos ya se han sumado a tu tiempo.`, title, true);
}

function showMiniResult(minutes, message, title = "¡Buen trabajo!", alreadyAwarded = false) {
  stopOrderGame();
  $("#memory-board").hidden = true;
  $("#runner-game").hidden = true;
  $("#order-game").hidden = true;
  $("#text-game").hidden = true;
  $("#mini-result").innerHTML = `<strong>${title}</strong><span>${message}</span>${alreadyAwarded ? "" : `<span>${minutes ? `Has ganado ${minutes} ${minutes === 1 ? "minuto" : "minutos"}.` : "Sigue jugando para conseguir minutos."}</span>`}`;
  $("#mini-result").hidden = false;
  $("#mini-return").hidden = false;
}

function finishMiniGame(minutes, message, title) {
  if (minutes > 0) playActionSound("reward");
  if (minutes) addMinutes(minutes);
  showMiniResult(minutes, message, title);
}

function handleRunnerKeyDown(event) {
  if ($("#runner-game").hidden || !miniDialog.open) return;
  if (["ArrowUp", "ArrowDown", " "].includes(event.key)) event.preventDefault();
  if (!event.repeat && (event.key === "ArrowUp" || event.key === " ") && runnerJump === 0) { runnerJumpVelocity = 11; playGameEffect("jump"); }
  if (event.key === "ArrowDown" && !runnerDuck) { runnerDuck = true; playGameEffect("duck"); }
}

function handleRunnerKeyUp(event) {
  if (event.key === "ArrowDown") runnerDuck = false;
}

function stopMiniGame() { stopRunner(); }

$("#intro-next").addEventListener("click", () => showScreen("start"));
$("#start-button").addEventListener("click", () => {
  $(".parcel-choice.is-selected .parcel").classList.add("parcel-opening");
  window.setTimeout(() => showScreen("reveal"), 420);
});
$("#pet-prev").addEventListener("click", () => setPetChoice(selectedPetIndex - 1));
$("#pet-next").addEventListener("click", () => setPetChoice(selectedPetIndex + 1));
$("#pet-name-input").addEventListener("input", (event) => { customPetName = event.currentTarget.value.slice(0, 16); updatePetPersonalization(); });
$("#accessory-prev").addEventListener("click", () => changeAccessory(-1));
$("#accessory-next").addEventListener("click", () => changeAccessory(1));
$("#enter-button").addEventListener("click", () => showScreen("howto"));
$("#howto-enter").addEventListener("click", () => { resetGame(); showScreen("game"); });
$("#play-again-button").addEventListener("click", returnToStart);
$("#restart-button").addEventListener("click", returnToStart);
$("#home-button").addEventListener("click", (event) => { event.preventDefault(); returnToStart(); });
$("#open-minigame").addEventListener("click", openMiniGame);
$("#close-minigame").addEventListener("click", closeMiniGame);
$("#mini-return").addEventListener("click", showMiniMenu);
$("#order-undo").addEventListener("click", undoOrderMessage);
$("#order-check").addEventListener("click", checkOrderMessage);
$("#text-check").addEventListener("click", checkTextAbbreviation);
$("#text-answer").addEventListener("keydown", (event) => { if (event.key === "Enter") checkTextAbbreviation(); });
$("#finish-game-from-menu").addEventListener("click", () => { closeMiniGame(); finishGame(); });
miniDialog.addEventListener("click", (event) => { if (event.target === miniDialog) closeMiniGame(); });
document.addEventListener("keydown", handleRunnerKeyDown);
document.addEventListener("keyup", handleRunnerKeyUp);

renderPetChoices();
renderActivities();
updateGameUI();
