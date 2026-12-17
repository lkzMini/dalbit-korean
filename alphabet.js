// "Primeros pasos" section: letter explorer, syllable builder and recognition quiz.
import { curriculumById } from "./curriculum.js";
import { getLang, onLangChange, t } from "./i18n.js";
import {
  BUILDER_FINALS, BUILDER_INITIALS, BUILDER_VOWELS, GROUPS, buildQuiz, buildSyllable, letterByJamo, lettersByGroup, syllableContains
} from "./alphabet-data.js";

const $ = (selector) => document.querySelector(selector);

let speak = () => false;
let group = "vowels";
let selected = "ㅏ";
let quiz = [];
let quizIndex = 0;
let quizCorrect = 0;
let quizMissed = [];
let quizAnswered = false;

const els = {};

function escapeHtml(text) {
  return String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

// ---------- Letter explorer ----------
function renderTabs() {
  for (const button of els.tabs.querySelectorAll("button")) {
    const active = button.dataset.group === group;
    button.setAttribute("aria-pressed", String(active));
    button.textContent = t(`alpha.tab.${button.dataset.group}`);
  }
  els.blurb.textContent = t(`alpha.blurb.${group}`);
}

function renderGrid() {
  els.grid.innerHTML = "";
  for (const letter of lettersByGroup(group)) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "alpha-card";
    button.dataset.jamo = letter.jamo;
    button.setAttribute("aria-pressed", String(letter.jamo === selected));
    button.setAttribute("aria-label", t("alpha.cardAria", letter.jamo, letter.rom));
    button.innerHTML = `<strong lang="ko">${letter.jamo}</strong><span>${escapeHtml(letter.rom)}</span>`;
    els.grid.appendChild(button);
  }
}

function exampleMarkup(letter) {
  const word = letter.example && curriculumById.get(letter.example);
  if (!word) return `<p class="alpha-muted">${t("alpha.detail.noExample")}</p>`;
  const marked = [...word.hangul].map((char) => (syllableContains(char, letter.jamo) ? `<mark>${char}</mark>` : char)).join("");
  return `<p class="alpha-word" lang="ko">${marked}</p><p class="alpha-muted">${escapeHtml(word.romanization)} · ${escapeHtml(word.meaning)}</p>`;
}

function renderDetail() {
  const letter = letterByJamo.get(selected);
  if (!letter) return;
  els.detail.innerHTML = `
    <div class="alpha-detail-head"><p class="alpha-big" lang="ko">${letter.jamo}</p><div><p class="alpha-kind">${t(`alpha.kind.${letter.kind}`)}</p><p class="alpha-rom">${escapeHtml(letter.rom)}</p></div></div>
    <p class="alpha-label">${t("alpha.detail.sound")}</p>
    <p class="alpha-tip">${escapeHtml(letter.tip[getLang()] || letter.tip.es)}</p>
    <button class="secondary-button" id="alphaPlay" type="button" aria-label="${t("alpha.playAria", letter.sample)}">${t("alpha.play")} <span lang="ko">${letter.sample}</span></button>
    <p class="alpha-label">${t("alpha.detail.example")}</p>
    ${exampleMarkup(letter)}`;
}

function selectLetter(jamo, { play = true } = {}) {
  selected = jamo;
  for (const button of els.grid.children) button.setAttribute("aria-pressed", String(button.dataset.jamo === jamo));
  renderDetail();
  if (play) speak(letterByJamo.get(jamo).sample);
}

function setGroup(next) {
  group = next;
  selected = lettersByGroup(group)[0].jamo;
  renderTabs();
  renderGrid();
  renderDetail();
}

// ---------- Syllable builder ----------
function fillSelect(select, items, { empty } = {}) {
  const chosen = select.value;
  select.innerHTML = "";
  if (empty) select.add(new Option(empty, ""));
  for (const item of items) select.add(new Option(item, item));
  if ([...select.options].some((option) => option.value === chosen)) select.value = chosen;
}

function renderBuilder() {
  const final = els.final.value;
  const result = buildSyllable(els.initial.value, els.vowel.value, final);
  els.builtText.textContent = result.text;
  els.builtRom.textContent = t("alpha.build.reads", result.rom || "…");
  const notes = [t(`alpha.build.layout.${result.layout}`)];
  if (final) notes.push(t("alpha.build.finalNote"));
  if (els.initial.value === "ㅇ") notes.push(t("alpha.build.silent"));
  els.builtNote.textContent = notes.join(" ");
}

function initBuilder() {
  fillSelect(els.initial, BUILDER_INITIALS);
  fillSelect(els.vowel, BUILDER_VOWELS);
  els.initial.value = els.initial.value || "ㅁ";
  els.vowel.value = els.vowel.value || "ㅏ";
  paintBuilderLabels();
  renderBuilder();
}

function paintBuilderLabels() {
  const chosen = els.final.value;
  fillSelect(els.final, BUILDER_FINALS, { empty: t("alpha.build.none") });
  els.final.value = chosen;
}

// ---------- Quiz ----------
function startQuiz() {
  quiz = buildQuiz(els.quizPool.value, 8);
  quizIndex = 0;
  quizCorrect = 0;
  quizMissed = [];
  els.quizStage.hidden = false;
  els.quizResult.hidden = true;
  renderQuestion();
}

function renderQuestion() {
  quizAnswered = false;
  const item = quiz[quizIndex];
  els.quizCounter.textContent = t("alpha.quiz.counter", quizIndex + 1, quiz.length);
  els.quizLetter.textContent = item.letter.jamo;
  els.quizFeedback.hidden = true;
  els.quizAnswers.innerHTML = "";
  item.options.forEach((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "answer";
    button.dataset.value = option;
    button.innerHTML = `<span>${escapeHtml(option)}</span>`;
    els.quizAnswers.appendChild(button);
  });
}

function answerQuiz(button) {
  if (quizAnswered) return;
  quizAnswered = true;
  const item = quiz[quizIndex];
  const correct = button.dataset.value === item.answer;
  if (correct) quizCorrect += 1; else quizMissed.push(item.letter.jamo);
  for (const option of els.quizAnswers.children) {
    option.disabled = true;
    if (option.dataset.value === item.answer) option.classList.add("correct");
  }
  if (!correct) button.classList.add("wrong");
  els.quizFeedbackTitle.textContent = t(correct ? "alpha.quiz.right" : "alpha.quiz.wrong");
  els.quizFeedbackText.textContent = t("alpha.quiz.fb", item.letter.jamo, item.answer);
  els.quizFeedback.className = correct ? "feedback" : "feedback wrong";
  els.quizFeedback.hidden = false;
  els.quizNextLabel.textContent = t(quizIndex + 1 < quiz.length ? "alpha.quiz.next" : "alpha.quiz.finish");
  els.quizNext.focus({ preventScroll: true });
}

function nextQuiz() {
  if (!quizAnswered) return;
  quizIndex += 1;
  if (quizIndex < quiz.length) { renderQuestion(); return; }
  els.quizStage.hidden = true;
  els.quizResult.hidden = false;
  els.quizResultText.textContent = t("alpha.quiz.result", quizCorrect, quiz.length);
  const missed = [...new Set(quizMissed)];
  els.quizReview.textContent = missed.length ? `${t("alpha.quiz.review")} ${missed.join(" ")}` : t("alpha.quiz.perfect");
}

// ---------- Links into the typing trainer ----------
function practiceTyping(mode) {
  const select = $("#typeMode");
  if (select) {
    select.value = mode;
    select.dispatchEvent(new Event("change"));
  }
  $("#teclear")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderAll() {
  renderTabs();
  renderGrid();
  renderDetail();
  paintBuilderLabels();
  renderBuilder();
  if (!els.quizStage.hidden && quiz[quizIndex]) {
    const question = quiz[quizIndex];
    els.quizCounter.textContent = t("alpha.quiz.counter", quizIndex + 1, quiz.length);
    if (quizAnswered) {
      els.quizFeedbackTitle.textContent = t(els.quizFeedback.classList.contains("wrong") ? "alpha.quiz.wrong" : "alpha.quiz.right");
      els.quizFeedbackText.textContent = t("alpha.quiz.fb", question.letter.jamo, question.answer);
      els.quizNextLabel.textContent = t(quizIndex + 1 < quiz.length ? "alpha.quiz.next" : "alpha.quiz.finish");
    }
  }
  if (!els.quizResult.hidden) {
    els.quizResultText.textContent = t("alpha.quiz.result", quizCorrect, quiz.length);
    const missed = [...new Set(quizMissed)];
    els.quizReview.textContent = missed.length ? `${t("alpha.quiz.review")} ${missed.join(" ")}` : t("alpha.quiz.perfect");
  }
}

export function initAlphabet({ speak: speakFn } = {}) {
  if (speakFn) speak = speakFn;
  Object.assign(els, {
    tabs: $("#alphaTabs"), blurb: $("#alphaBlurb"), grid: $("#alphaGrid"), detail: $("#alphaDetail"),
    initial: $("#buildInitial"), vowel: $("#buildVowel"), final: $("#buildFinal"),
    builtText: $("#builtText"), builtRom: $("#builtRom"), builtNote: $("#builtNote"),
    quizPool: $("#quizPool"), quizStart: $("#quizStart"), quizStage: $("#quizStage"), quizResult: $("#quizResult"),
    quizCounter: $("#quizCounter"), quizLetter: $("#quizLetter"), quizAnswers: $("#quizAnswers"), quizFeedback: $("#quizFeedback"),
    quizFeedbackTitle: $("#quizFeedbackTitle"), quizFeedbackText: $("#quizFeedbackText"), quizNext: $("#quizNext"), quizNextLabel: $("#quizNextLabel"),
    quizResultText: $("#quizResultText"), quizReview: $("#quizReview"), quizAgain: $("#quizAgain"), quizPlay: $("#quizPlay")
  });
  if (!els.grid) return;

  els.tabs.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-group]");
    if (button && GROUPS.includes(button.dataset.group)) setGroup(button.dataset.group);
  });
  els.grid.addEventListener("click", (event) => {
    const button = event.target.closest(".alpha-card");
    if (button) selectLetter(button.dataset.jamo);
  });
  els.detail.addEventListener("click", (event) => {
    if (event.target.closest("#alphaPlay")) speak(letterByJamo.get(selected).sample);
  });
  for (const select of [els.initial, els.vowel, els.final]) select.addEventListener("change", renderBuilder);
  els.quizStart.addEventListener("click", startQuiz);
  els.quizAgain.addEventListener("click", startQuiz);
  els.quizPlay.addEventListener("click", () => { const item = quiz[quizIndex]; if (item) speak(item.letter.sample); });
  els.quizAnswers.addEventListener("click", (event) => { const button = event.target.closest(".answer"); if (button) answerQuiz(button); });
  els.quizNext.addEventListener("click", nextQuiz);
  $("#alphaTypeVowels")?.addEventListener("click", () => practiceTyping("vowels"));
  $("#alphaTypeConsonants")?.addEventListener("click", () => practiceTyping("consonants"));

  initBuilder();
  setGroup(group);
  onLangChange(renderAll);
}
