import { curriculum, units } from "./curriculum.js";
import { onLangChange, t } from "./i18n.js";
import { DRILLS, KEY_ROWS, SHIFT_JAMO, matchesKey, randomSyllable, recordKey, shuffle, toBlocks, weakJamo } from "./keyboard.js";

const STORAGE_KEY = "dalbit-typing-v1";
const ROUND_SIZE = 10;
const $ = (selector) => document.querySelector(selector);

const els = {
  section: $("#teclear"), mode: $("#typeMode"), unit: $("#typeUnit"), unitWrap: $("#typeUnitWrap"),
  stage: $("#typeStage"), counter: $("#typeCounter"), text: $("#typeText"), steps: $("#typeSteps"),
  meaning: $("#typeMeaning"), keyboard: $("#typeKeyboard"), hints: $("#typeHints"),
  start: $("#typeStart"), summary: $("#typeSummary"), weak: $("#typeWeak"), message: $("#typeMessage"),
  total: $("#typeTotal"), best: $("#typeBest")
};

let saved = loadSaved();
let queue = [];
let index = 0;
let blocks = [];
let blockIndex = 0;
let stepIndex = 0;
let active = false;
let hits = 0;
let misses = 0;
let startedAt = null;
let roundStats = {};

function loadSaved() {
  const fallback = { keys: {}, rounds: 0, bestCpm: 0 };
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return raw && typeof raw === "object" ? { ...fallback, ...raw } : fallback;
  } catch { return fallback; }
}

function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(saved)); } catch { /* storage unavailable */ }
}

function buildKeyboard() {
  els.keyboard.innerHTML = "";
  for (const row of KEY_ROWS) {
    const rowEl = document.createElement("div");
    rowEl.className = "tk-row";
    [...row.letters].forEach((letter, i) => {
      const key = document.createElement("div");
      key.className = "tk-key";
      key.dataset.code = `Key${letter.toUpperCase()}`;
      const shifted = SHIFT_JAMO[letter] ? `<i class="tk-shift">${SHIFT_JAMO[letter]}</i>` : "";
      key.innerHTML = `${shifted}<b class="tk-jamo">${row.jamo[i]}</b><small>${letter.toUpperCase()}</small>`;
      rowEl.appendChild(key);
    });
    els.keyboard.appendChild(rowEl);
  }
}

function keyEl(code) { return els.keyboard.querySelector(`[data-code="${code}"]`); }

function flash(code, kind) {
  const el = keyEl(code);
  if (!el) return;
  el.classList.add(kind);
  setTimeout(() => el.classList.remove(kind), 180);
}

function buildQueue() {
  const mode = els.mode.value;
  if (DRILLS[mode]) {
    const pool = [...DRILLS[mode].items];
    return Array.from({ length: ROUND_SIZE }, (_, i) => ({ text: pool[i % pool.length] })).sort(() => Math.random() - 0.5);
  }
  if (mode === "syllables") return Array.from({ length: ROUND_SIZE }, () => ({ text: randomSyllable() }));
  if (mode === "weak") {
    const weak = weakJamo(saved.keys, 6);
    if (!weak.length) return [];
    return Array.from({ length: ROUND_SIZE }, (_, i) => ({ text: weak[i % weak.length] })).sort(() => Math.random() - 0.5);
  }
  const unit = els.unit.value;
  const words = curriculum.filter((word) => (unit === "all" || word.unit === unit) && toBlocks(word.hangul).length);
  return shuffle(words).slice(0, ROUND_SIZE).map((word) => ({
    id: word.id, text: word.hangul, meaning: `${word.meaning} · ${word.romanization}`
  }));
}

function showHints() { return els.hints.checked; }

function render() {
  const item = queue[index];
  els.counter.textContent = `${index + 1} / ${queue.length}`;
  els.text.innerHTML = blocks.map((block, i) => {
    const state = i < blockIndex ? "done" : i === blockIndex ? "now" : "";
    return `<span class="tk-char ${state}">${block.char === " " ? "␣" : block.char}</span>`;
  }).join("");
  els.meaning.textContent = item?.meaning || "";
  const block = blocks[blockIndex];
  if (block && showHints()) {
    els.steps.innerHTML = block.steps.map((step, i) => {
      const state = i < stepIndex ? "done" : i === stepIndex ? "now" : "";
      return `<span class="tk-step ${state}">${step.jamo === " " ? "␣" : step.jamo}</span>`;
    }).join("");
  } else {
    els.steps.innerHTML = "";
  }
  els.keyboard.classList.toggle("no-hints", !showHints());
  els.keyboard.querySelectorAll(".tk-key.next, .tk-key.next-shift").forEach((el) => el.classList.remove("next", "next-shift"));
  const step = block?.steps[stepIndex];
  if (step && showHints()) {
    keyEl(step.code)?.classList.add("next");
    if (step.shift) keyEl(step.code)?.classList.add("next-shift");
  }
}

function loadItemLabels() {
  const item = queue[index];
  if (item?.id) {
    const word = curriculum.find((w) => w.id === item.id);
    if (word) item.meaning = `${word.meaning} · ${word.romanization}`;
  }
  render();
}

function loadItem() {
  blocks = toBlocks(queue[index].text);
  blockIndex = 0;
  stepIndex = 0;
  render();
}

function startRound() {
  queue = buildQueue();
  if (!queue.length) {
    els.message.textContent = t("type.noWeak");
    return;
  }
  els.message.textContent = "";
  index = 0; hits = 0; misses = 0; startedAt = null; roundStats = {};
  active = true;
  els.summary.hidden = true;
  els.stage.hidden = false;
  loadItem();
}

let lastSummary = null;

function renderSummary() {
  if (!lastSummary) return;
  const { accuracy, cpm, misses, isBest, weak } = lastSummary;
  els.summary.innerHTML = `<p class="eyebrow">${t("type.done")}</p>
    <div class="tk-result"><div><strong>${accuracy}%</strong><span>${t("type.accuracy")}</span></div><div><strong>${cpm}</strong><span>${t("type.cpm")}${isBest ? t("type.record") : ""}</span></div><div><strong>${misses}</strong><span>${t("type.errors")}</span></div></div>
    <p class="tk-weak">${weak.length ? `${t("type.hard")} <b lang="ko">${weak.join(" ")}</b>` : t("type.clean")}</p>
    <button class="primary-button compact" id="typeAgain" type="button">${t("type.again")}</button>`;
  $("#typeAgain").addEventListener("click", startRound);
}

function finishRound() {
  active = false;
  const minutes = Math.max((Date.now() - startedAt) / 60000, 1 / 600);
  const cpm = Math.round(hits / minutes);
  const total = hits + misses;
  const accuracy = total ? Math.round((hits / total) * 100) : 100;
  saved.rounds += 1;
  const isBest = cpm > saved.bestCpm && total >= 10;
  if (isBest) saved.bestCpm = cpm;
  persist();
  lastSummary = { accuracy, cpm, misses, isBest, weak: weakJamo(roundStats, 5, 1) };
  els.summary.hidden = false;
  els.stage.hidden = true;
  renderSummary();
  updateStats();
}

function press(event) {
  const step = blocks[blockIndex]?.steps[stepIndex];
  if (!step) return;
  if (!startedAt) startedAt = Date.now();
  const ok = matchesKey(step, event);
  saved.keys = recordKey(saved.keys, step.jamo, ok);
  roundStats = recordKey(roundStats, step.jamo, ok);
  if (!ok) {
    misses += 1;
    flash(event.code, "bad");
    els.text.classList.remove("shake");
    void els.text.offsetWidth;
    els.text.classList.add("shake");
    persist();
    return;
  }
  hits += 1;
  flash(step.code, "good");
  stepIndex += 1;
  if (stepIndex >= blocks[blockIndex].steps.length) { blockIndex += 1; stepIndex = 0; }
  if (blockIndex >= blocks.length) {
    index += 1;
    persist();
    if (index >= queue.length) { finishRound(); return; }
    loadItem();
    return;
  }
  render();
}

function onKeydown(event) {
  if (!active || els.section.hidden) return;
  const target = event.target;
  if (target instanceof HTMLElement && target.matches("input:not(#typeHints), select, textarea")) return;
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (/^(Shift|Control|Alt|Meta|CapsLock|Tab|Escape|Enter|Backspace|F\d+|Arrow.*|Process|Lang\d)/.test(event.code) && event.code !== "Space") return;
  if (event.code === "Space" || /^Key[A-Z]$/.test(event.code)) {
    event.preventDefault();
    press(event);
  }
}

function pressByClick(code, shift) { press({ code, shiftKey: shift }); }

function updateStats() {
  const known = Object.values(saved.keys).reduce((sum, { hit, miss }) => sum + hit + miss, 0);
  els.total.textContent = t("type.stats", saved.rounds, known);
  els.best.textContent = saved.bestCpm ? t("type.best", saved.bestCpm) : t("type.noBest");
  const weak = weakJamo(saved.keys, 6);
  els.weak.innerHTML = weak.length ? `${t("type.weakList")} <b lang="ko">${weak.join(" ")}</b>` : t("type.weakNone");
}

function syncMode() {
  els.unitWrap.hidden = els.mode.value !== "words";
}

function init() {
  if (!els.section) return;
  buildKeyboard();
  for (const unit of units) {
    const option = document.createElement("option");
    option.value = unit.id;
    option.textContent = `${unit.id}. ${unit.title}`;
    els.unit.appendChild(option);
  }
  els.stage.hidden = true;
  els.summary.hidden = true;
  els.start.addEventListener("click", startRound);
  els.mode.addEventListener("change", syncMode);
  els.hints.addEventListener("change", () => { if (active) render(); });
  els.keyboard.addEventListener("click", (event) => {
    const key = event.target.closest(".tk-key");
    if (!active || !key) return;
    const shift = Boolean(event.target.closest(".tk-shift"));
    pressByClick(key.dataset.code, shift);
  });
  document.addEventListener("keydown", onKeydown);
  syncMode();
  updateStats();
  onLangChange(() => {
    for (const option of els.unit.options) if (option.value !== "all") option.textContent = `${option.value}. ${units.find((u) => String(u.id) === option.value).title}`;
    updateStats();
    renderSummary();
    if (active) loadItemLabels();
  });
}

init();
