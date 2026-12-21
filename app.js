// Track the end time instead of counting ticks; background tabs throttle setInterval.

const critterEl = document.getElementById("critter");
const statusEl = document.getElementById("status");
const timeEl = document.getElementById("time");
const ringFill = document.getElementById("ring-fill");
const startBtn = document.getElementById("start-btn");
const pauseBtn = document.getElementById("pause-btn");
const resetBtn = document.getElementById("reset-btn");
const presetBtns = document.querySelectorAll(".preset");
const customForm = document.getElementById("custom-form");
const collectionList = document.getElementById("collection-list");

const RING_LENGTH = 2 * Math.PI * 100;
ringFill.style.strokeDasharray = RING_LENGTH;

const state = {
  species: null,
  totalMs: 0,
  remainingMs: 0,
  endTime: null,
  intervalId: null,
  stage: 0,
  foodName: "",
};

function formatTime(ms) {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function renderCritter(stage, animation) {
  critterEl.innerHTML = drawCritter(state.species, stage);
  critterEl.className = "critter " + (animation || "");
}

function render() {
  const progress = state.totalMs === 0 ? 0 : 1 - state.remainingMs / state.totalMs;
  timeEl.textContent = formatTime(state.remainingMs);
  ringFill.style.strokeDashoffset = RING_LENGTH * (1 - progress);
  document.title = state.endTime ? `${formatTime(state.remainingMs)} - Kitchen Critters` : "Kitchen Critters Timer";

  const newStage = stageForProgress(progress);
  if (newStage !== state.stage) {
    state.stage = newStage;
    const name = CRITTERS[state.species].names[newStage];
    if (newStage === 3) {
      renderCritter(newStage, "bounce");
    } else {
      renderCritter(newStage, "evolving");
      statusEl.textContent = `Your critter evolved into ${name}!`;
    }
  }
}

function tick() {
  state.remainingMs = Math.max(0, state.endTime - Date.now());
  render();
  if (state.remainingMs === 0) finish();
}

function loadTimer(seconds, species, foodName) {
  stopInterval();
  state.species = species;
  state.totalMs = seconds * 1000;
  state.remainingMs = state.totalMs;
  state.endTime = null;
  state.stage = 0;
  state.foodName = foodName;
  renderCritter(0, "");
  statusEl.textContent = `${foodName}: press Start to warm up the egg.`;
  render();
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  resetBtn.disabled = false;
}

function start() {
  if (state.remainingMs <= 0) return;
  state.endTime = Date.now() + state.remainingMs;
  state.intervalId = setInterval(tick, 250);
  if (state.stage === 0) {
    critterEl.className = "critter wobble";
    statusEl.textContent = "The egg is wobbling...";
  }
  startBtn.disabled = true;
  pauseBtn.disabled = false;
}

function pause() {
  state.remainingMs = Math.max(0, state.endTime - Date.now());
  stopInterval();
  state.endTime = null;
  statusEl.textContent = "Paused.";
  critterEl.classList.remove("wobble");
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  render();
}

function reset() {
  loadTimer(state.totalMs / 1000, state.species, state.foodName);
}

function finish() {
  stopInterval();
  state.endTime = null;
  const finalName = CRITTERS[state.species].names[3];
  statusEl.textContent = `${state.foodName} is ready! ${finalName} appeared!`;
  timeEl.textContent = "Done!";
  document.title = "Ready! - Kitchen Critters";
  startBtn.disabled = true;
  pauseBtn.disabled = true;
  playChime();
  addToCollection(finalName);
}

function stopInterval() {
  if (state.intervalId !== null) {
    clearInterval(state.intervalId);
    state.intervalId = null;
  }
}

function playChime() {
  try {
    const audio = new (window.AudioContext || window.webkitAudioContext)();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.frequency.value = freq;
      osc.type = "triangle";
      const t = audio.currentTime + i * 0.25;
      gain.gain.setValueAtTime(0.3, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
      osc.connect(gain).connect(audio.destination);
      osc.start(t);
      osc.stop(t + 0.6);
    });
  } catch (err) {
  }
}

const STORAGE_KEY = "kitchen-critters-collection";

function loadCollection() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch (err) {
    return {};
  }
}

function addToCollection(name) {
  const collection = loadCollection();
  collection[name] = (collection[name] || 0) + 1;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(collection));
  } catch (err) {
  }
  renderCollection(collection);
}

function renderCollection(collection) {
  const entries = Object.entries(collection);
  if (entries.length === 0) {
    collectionList.innerHTML = '<li class="empty">Finish a timer to collect your first critter.</li>';
    return;
  }
  collectionList.innerHTML = entries
    .map(([name, count]) => `<li>${name} &times; ${count}</li>`)
    .join("");
}

presetBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    presetBtns.forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
    const food = btn.childNodes[0].textContent.trim();
    loadTimer(Number(btn.dataset.seconds), btn.dataset.critter, food);
  });
});

customForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const min = Number(document.getElementById("custom-min").value) || 0;
  const sec = Number(document.getElementById("custom-sec").value) || 0;
  const total = min * 60 + sec;
  if (total <= 0) {
    statusEl.textContent = "Enter a time longer than 0 seconds.";
    return;
  }
  presetBtns.forEach((b) => b.classList.remove("selected"));
  const species = Object.keys(CRITTERS)[Math.floor(Math.random() * 3)];
  loadTimer(total, species, "Your food");
});

startBtn.addEventListener("click", start);
pauseBtn.addEventListener("click", pause);
resetBtn.addEventListener("click", reset);

renderCollection(loadCollection());
