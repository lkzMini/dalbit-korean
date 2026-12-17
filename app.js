import { curriculum, curriculumById, forvoUrl, units } from "./curriculum.js";
import { calculateMetrics } from "./metrics.js";
import { dateKey, getWordState, reviewWord } from "./review.js";
import { buildExercise, selectSessionWords } from "./session.js";
import "./typing.js";
import { initAlphabet } from "./alphabet.js";
import { audioUrl, hasExampleAudio, hasWordAudio, loadManifest, playAudio, stopAudio } from "./audio.js";
import { applyStatic, getLang, onLangChange, setLang, t } from "./i18n.js";
import { importProgress, loadProgress, resetProgress, saveProgress } from "./storage.js";

const $ = (selector) => document.querySelector(selector);
const els = {
  start: $("#startButton"), secondaryStart: $("#secondaryStart"), placeholder: $("#lessonPlaceholder"),
  quiz: $("#quiz"), result: $("#result"), prompt: $("#quizPrompt"), hint: $("#quizHint"),
  romanization: $("#quizRomanization"), type: $("#quizType"), answers: $("#answers"),
  typingForm: $("#typingForm"), typingInput: $("#typingInput"), audio: $("#audioButton"),
  feedback: $("#feedback"), feedbackTitle: $("#feedbackTitle"), feedbackText: $("#feedbackText"),
  feedbackExample: $("#feedbackExample"), next: $("#nextButton"), fill: $("#progressFill"),
  counter: $("#lessonCounter"), timer: $("#lessonTimer"), score: $("#resultScore"), ring: $("#resultRing"),
  resultTitle: $("#resultTitle"), resultText: $("#resultText"), another: $("#anotherSession"), close: $("#closeResult"),
  streak: $("#streakValue"), newWords: $("#newValue"), learning: $("#learningValue"),
  mastered: $("#masteredValue"), due: $("#dueValue"), accuracy: $("#accuracyValue"),
  bars: $("#weekBars"), weekLabels: $("#weekLabels"), unitGrid: $("#unitGrid"),
  vocabGrid: $("#vocabGrid"), vocabEmpty: $("#vocabEmpty"), statusFilter: $("#statusFilter"),
  unitFilter: $("#unitFilter"), romanizationToggle: $("#romanizationToggle"), today: $("#todayLabel"),
  resumeNote: $("#resumeNote"), sessionPreview: $("#sessionPreview"), export: $("#exportButton"),
  import: $("#importInput"), reset: $("#resetButton"), toast: $("#toast"),
  feedbackForvo: $("#feedbackForvo"), feedbackExampleAudio: $("#feedbackExampleAudio"), langButton: $("#langButton"), themeButton: $("#themeButton"),
  readUnit: $("#readUnit"), readHangul: $("#readHangul"), readRoman: $("#readRoman"), readMeaning: $("#readMeaning"),
  readReveal: $("#readReveal"), readAudio: $("#readAudio"), readForvo: $("#readForvo"), readNext: $("#readNext"),
  readCounter: $("#readCounter")
};

const loaded = loadProgress();
let progress = loaded.progress;
let session = [];
let current = 0;
let correctCount = 0;
let answered = false;
let startedAt = null;
let timerId = null;
let showRomanization = false;
let toastTimer = null;

function showToast(message, kind = "info") {
  clearTimeout(toastTimer);
  els.toast.textContent = message;
  els.toast.dataset.kind = kind;
  els.toast.hidden = false;
  toastTimer = setTimeout(() => { els.toast.hidden = true; }, 6000);
}

function koreanVoice() {
  if (!("speechSynthesis" in window)) return null;
  return window.speechSynthesis.getVoices().find((voice) => voice.lang.toLowerCase().startsWith("ko")) || null;
}

function speakText(text, unavailableMessage) {
  const voice = koreanVoice();
  if (!text || !voice) {
    showToast(unavailableMessage);
    return false;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ko-KR";
  utterance.voice = voice;
  utterance.rate = 0.82;
  window.speechSynthesis.speak(utterance);
  return true;
}

// Order: bundled recording -> browser Korean voice -> message pointing to the native-speaker link.
async function speakWord(word, unavailableMessage) {
  if (!word) return false;
  if (hasWordAudio(word.id) && await playAudio(audioUrl(word.id))) return true;
  stopAudio();
  return speakText(word.hangul, unavailableMessage);
}

function speakCurrent() {
  return speakWord(session[current]?.word, t("voice.missingSession"));
}

function canPlayWord(word) {
  return hasWordAudio(word.id) || Boolean(koreanVoice());
}

function exerciseLabel(type) {
  return t(`ex.${type}`);
}

function deterministicOptions(options, wordId) {
  const offset = [...wordId].reduce((sum, character) => sum + character.charCodeAt(0), 0) % options.length;
  return [...options.slice(offset), ...options.slice(0, offset)];
}

function updateDashboard() {
  const metrics = calculateMetrics(progress, curriculum);
  els.newWords.textContent = metrics.newWords;
  els.learning.textContent = metrics.learning;
  els.mastered.textContent = metrics.mastered;
  els.due.textContent = metrics.due;
  els.accuracy.textContent = metrics.recentAccuracy === null ? "—" : `${metrics.recentAccuracy}%`;
  els.streak.textContent = metrics.streak;

  els.weekLabels.innerHTML = "";
  els.bars.innerHTML = "";
  for (let offset = 6; offset >= 0; offset -= 1) {
    const day = new Date();
    day.setDate(day.getDate() - offset);
    const key = dateKey(day);
    const count = progress.sessions.filter((item) => item.date === key).length;
    const label = document.createElement("span");
    label.textContent = new Intl.DateTimeFormat(getLang(), { weekday: "narrow" }).format(day);
    const bar = document.createElement("i");
    bar.className = count ? "done" : "";
    bar.style.setProperty("--activity", String(Math.min(1, 0.45 + count * 0.2)));
    bar.title = t("week.title", key, count);
    els.weekLabels.appendChild(label);
    els.bars.appendChild(bar);
  }

  const todayDone = progress.sessions.some((item) => item.date === dateKey());
  els.start.querySelector("span").textContent = t(todayDone ? "start.continue" : "start.begin");
  els.resumeNote.textContent = metrics.due
    ? t("resume.due", metrics.due)
    : t(todayDone ? "resume.done" : "resume.fresh");

  renderUnits(metrics.unitProgress);
  renderVocabulary();
  updateSessionPreview();
}

function renderUnits(unitProgress) {
  els.unitGrid.innerHTML = "";
  for (const unit of units) {
    const stats = unitProgress[unit.id];
    const percentage = Math.round((stats.seen / stats.total) * 100);
    const article = document.createElement("article");
    article.className = "unit-card";
    article.innerHTML = `<div class="unit-card-head"><span>${t("unit.card")} ${String(unit.id).padStart(2, "0")}</span><strong>${percentage}%</strong></div><h3>${unit.title}</h3><p>${unit.description}</p><div class="unit-stats"><span>${stats.seen}/${stats.total} ${t("unit.seen")}</span><span>${stats.mastered} ${t("unit.mastered")}</span></div><div class="path-progress"><span style="width:${percentage}%"></span></div>`;
    els.unitGrid.appendChild(article);
  }
}

function matchesStatus(state, filter) {
  if (filter === "all") return true;
  if (filter === "seen") return state.exposures > 0;
  if (filter === "new") return state.exposures === 0;
  if (filter === "mastered") return state.level === 5;
  return state.exposures > 0 && state.level < 5;
}

function renderVocabulary() {
  const status = els.statusFilter.value;
  const unit = els.unitFilter.value;
  const visible = curriculum.filter((word) => {
    const state = getWordState(progress, word.id);
    return matchesStatus(state, status) && (unit === "all" || word.unit === Number(unit));
  });
  els.vocabGrid.innerHTML = "";
  els.vocabEmpty.hidden = visible.length > 0;
  for (const word of visible) {
    const state = getWordState(progress, word.id);
    const card = document.createElement("article");
    card.className = "vocab-card";
    card.innerHTML = `<div><strong lang="ko">${word.hangul}</strong><span class="vocab-romanization" ${showRomanization ? "" : "hidden"}>${word.romanization}</span></div><p>${word.meaning}</p><span class="level-tag">${t("vocab.level", t(`level.${state.level}`), state.level)}</span><button class="play-word" type="button" data-id="${word.id}" aria-label="${t("audio.aria")}">▶</button><a class="forvo-link" href="${forvoUrl(word.hangul)}" target="_blank" rel="noopener noreferrer" aria-label="${t("vocab.forvoAria", word.hangul)}">${t("vocab.forvo")}</a>`;
    els.vocabGrid.appendChild(card);
  }
}

function updateSessionPreview() {
  const preview = selectSessionWords(curriculum, progress);
  const reviews = preview.filter((item) => item.state.exposures > 0).length;
  const newCount = preview.length - reviews;
  els.sessionPreview.textContent = t("session.preview", reviews, newCount);
}

function updateTimer() {
  const seconds = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));
  els.timer.textContent = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function begin() {
  session = selectSessionWords(curriculum, progress).map((item) => ({ ...item, exercise: buildExercise(item, curriculum) }));
  current = 0;
  correctCount = 0;
  answered = false;
  startedAt = Date.now();
  els.placeholder.hidden = true;
  els.result.hidden = true;
  els.quiz.hidden = false;
  clearInterval(timerId);
  timerId = setInterval(updateTimer, 1000);
  updateTimer();
  renderQuestion();
  $("#sesion").scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderQuestion() {
  answered = false;
  const item = session[current];
  let exercise = item.exercise;
  if (exercise.type === "audio" && !canPlayWord(item.word)) exercise = buildExercise({ ...item, type: "ko-to-es" }, curriculum);
  item.activeExercise = exercise;

  els.counter.textContent = `${current + 1} / ${session.length}`;
  els.fill.style.width = `${(current / session.length) * 100}%`;
  els.type.textContent = exerciseLabel(exercise.type);
  els.answers.innerHTML = "";
  els.feedback.hidden = true;
  els.feedback.className = "feedback";
  els.typingForm.hidden = exercise.type !== "typing";
  els.answers.hidden = exercise.type === "typing";
  els.audio.hidden = exercise.type !== "audio";
  els.romanization.hidden = true;
  els.romanization.textContent = item.word.romanization;

  if (exercise.type === "audio") {
    els.prompt.textContent = "듣기";
    els.hint.textContent = t("ex.hint.audio");
    setTimeout(speakCurrent, 180);
  } else if (exercise.type === "typing") {
    els.prompt.textContent = exercise.prompt;
    els.hint.textContent = t("ex.hint.typing");
    els.typingInput.value = "";
    setTimeout(() => els.typingInput.focus(), 0);
  } else {
    els.prompt.textContent = exercise.prompt;
    els.hint.textContent = t(`ex.hint.${exercise.type}`);
  }

  if (exercise.type !== "typing") {
    deterministicOptions(exercise.options, item.word.id).forEach((option, index) => {
      const button = document.createElement("button");
      button.className = "answer";
      button.type = "button";
      button.innerHTML = `<span>${option}</span><b>${String.fromCharCode(65 + index)}</b>`;
      button.addEventListener("click", () => submitAnswer(option, button));
      els.answers.appendChild(button);
    });
  }
}

function submitAnswer(choice, chosenButton = null) {
  if (answered) return;
  answered = true;
  const item = session[current];
  const exercise = item.activeExercise;
  const normalizedChoice = String(choice).trim().normalize("NFC");
  const correct = normalizedChoice === exercise.answer.normalize("NFC");
  if (correct) correctCount += 1;

  progress.words[item.word.id] = reviewWord(getWordState(progress, item.word.id), correct);
  progress.stats.attempts += 1;
  if (correct) progress.stats.correct += 1;
  progress = saveProgress(progress);

  [...els.answers.children].forEach((button) => {
    button.disabled = true;
    if (button.querySelector("span").textContent === exercise.answer) button.classList.add("correct");
  });
  if (!correct && chosenButton) chosenButton.classList.add("wrong");
  els.typingInput.disabled = true;
  els.typingForm.querySelector("button").disabled = true;

  els.feedbackTitle.textContent = t(correct ? "fb.right" : "fb.wrong");
  lastCorrect = correct;
  renderFeedbackText();
  els.feedbackExample.hidden = !item.word.example;
  els.feedbackForvo.href = forvoUrl(item.word.hangul);
  els.romanization.hidden = !showRomanization;
  els.feedback.className = correct ? "feedback" : "feedback wrong";
  els.feedback.hidden = false;
  els.next.focus({ preventScroll: true });
  updateDashboard();
}

let lastCorrect = false;

function renderFeedbackText() {
  const item = session[current];
  if (!item) return;
  const exercise = item.activeExercise;
  els.feedbackTitle.textContent = t(lastCorrect ? "fb.right" : "fb.wrong");
  els.feedbackText.textContent = lastCorrect
    ? t("fb.meansRight", item.word.hangul, item.word.meaning)
    : t("fb.meansWrong", exercise.answer, item.word.hangul, item.word.meaning);
  els.feedbackExampleAudio.hidden = !(item.word.example && hasExampleAudio(item.word.id));
  els.feedbackExample.textContent = item.word.example ? `${item.word.example.ko} · ${item.word.example.text}` : "";
}

function nextQuestion() {
  if (!answered) return;
  current += 1;
  els.typingInput.disabled = false;
  els.typingForm.querySelector("button").disabled = false;
  if (current < session.length) renderQuestion(); else finish();
}

function finish() {
  clearInterval(timerId);
  const attempts = session.length;
  const percentage = Math.round((correctCount / attempts) * 100);
  progress.sessions.push({
    date: dateKey(), correct: correctCount, attempts, score: percentage,
    duration: Math.max(1, Math.floor((Date.now() - startedAt) / 1000))
  });
  progress.sessions = progress.sessions.slice(-180);
  progress = saveProgress(progress);
  updateDashboard();

  els.quiz.hidden = true;
  els.result.hidden = false;
  els.counter.textContent = `${attempts} / ${attempts}`;
  els.fill.style.width = "100%";
  els.score.textContent = `${percentage}%`;
  els.ring.style.setProperty("--score", `${percentage * 3.6}deg`);
  els.resultTitle.textContent = t(percentage >= 88 ? "result.t1" : percentage >= 63 ? "result.t2" : "result.t3");
  els.resultText.textContent = t("result.text", correctCount, attempts);
}

function closeResult() {
  els.result.hidden = true;
  els.placeholder.hidden = false;
  $("#inicio").scrollIntoView({ behavior: "smooth" });
}

function exportData() {
  const blob = new Blob([JSON.stringify(progress, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `dalbit-progress-${dateKey()}.json`;
  link.click();
  URL.revokeObjectURL(url);
  showToast(t("data.exported"));
}

async function handleImport(event) {
  const [file] = event.target.files;
  if (!file) return;
  try {
    const raw = await file.text();
    if (!window.confirm(t("data.confirmImport"))) return;
    progress = importProgress(raw);
    updateDashboard();
    showToast(t("data.imported"));
  } catch (error) {
    showToast(error.message, "error");
  } finally {
    event.target.value = "";
  }
}

function handleReset() {
  const confirmation = window.prompt(t("data.resetPrompt"));
  if (confirmation !== t("data.resetWord")) {
    if (confirmation !== null) showToast(t("data.resetCancelled"));
    return;
  }
  progress = resetProgress();
  updateDashboard();
  showToast(t("data.resetDone"));
}

// ---------- Lectura ----------
let readDeck = [];
let readIndex = 0;
let readRevealed = false;

function buildReadDeck() {
  const unit = els.readUnit.value;
  readDeck = curriculum.filter((word) => unit === "all" || word.unit === Number(unit));
  readIndex = 0;
  renderReading();
}

function renderReading() {
  const word = readDeck[readIndex];
  readRevealed = false;
  els.readHangul.textContent = word.hangul;
  els.readRoman.textContent = word.romanization;
  els.readMeaning.textContent = word.meaning;
  els.readRoman.hidden = true;
  els.readMeaning.hidden = true;
  els.readReveal.textContent = t("read.reveal");
  els.readForvo.href = forvoUrl(word.hangul);
  els.readCounter.textContent = `${readIndex + 1} / ${readDeck.length}`;
}

function toggleReadReveal() {
  readRevealed = !readRevealed;
  els.readRoman.hidden = !readRevealed;
  els.readMeaning.hidden = !readRevealed;
  els.readReveal.textContent = t(readRevealed ? "read.hide" : "read.reveal");
}

els.readUnit.addEventListener("change", buildReadDeck);
els.readReveal.addEventListener("click", toggleReadReveal);
els.readNext.addEventListener("click", () => { readIndex = (readIndex + 1) % readDeck.length; renderReading(); });
els.readAudio.addEventListener("click", () => speakWord(readDeck[readIndex], t("voice.missingRead")));

els.start.addEventListener("click", begin);
els.secondaryStart.addEventListener("click", begin);
els.another.addEventListener("click", begin);
els.next.addEventListener("click", nextQuestion);
els.close.addEventListener("click", closeResult);
els.audio.addEventListener("click", speakCurrent);
els.typingForm.addEventListener("submit", (event) => { event.preventDefault(); submitAnswer(els.typingInput.value); });
els.vocabGrid.addEventListener("click", (event) => {
  const button = event.target.closest(".play-word");
  if (button) speakWord(curriculumById.get(button.dataset.id), t("voice.missingRead"));
});
els.feedbackExampleAudio.addEventListener("click", async () => {
  const word = session[current]?.word;
  if (word && hasExampleAudio(word.id)) await playAudio(audioUrl(word.id, "example"));
});
els.statusFilter.addEventListener("change", renderVocabulary);
els.unitFilter.addEventListener("change", renderVocabulary);
els.romanizationToggle.addEventListener("click", () => {
  showRomanization = !showRomanization;
  els.romanizationToggle.setAttribute("aria-pressed", String(showRomanization));
  els.romanizationToggle.textContent = t(showRomanization ? "rom.hide" : "rom.show");
  renderVocabulary();
});
els.export.addEventListener("click", exportData);
els.import.addEventListener("change", handleImport);
els.reset.addEventListener("click", handleReset);

document.addEventListener("keydown", (event) => {
  if (!els.feedback.hidden && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    nextQuestion();
  }
  if (!els.quiz.hidden && els.feedback.hidden && !els.answers.hidden && /^[1-4a-d]$/i.test(event.key)) {
    const index = /\d/.test(event.key) ? Number(event.key) - 1 : event.key.toLowerCase().charCodeAt(0) - 97;
    els.answers.children[index]?.click();
  }
});

function fillUnitSelects() {
  for (const select of [els.unitFilter, els.readUnit]) {
    const chosen = select.value;
    while (select.options.length > 1) select.remove(1);
    for (const unit of units) {
      const option = document.createElement("option");
      option.value = unit.id;
      option.textContent = `${unit.id}. ${unit.title}`;
      select.appendChild(option);
    }
    select.value = chosen || "all";
  }
}

function currentTheme() { return document.documentElement.dataset.theme === "dark" ? "dark" : "light"; }

function paintTheme() {
  const dark = currentTheme() === "dark";
  els.themeButton.textContent = dark ? "☀️" : "🌙";
  els.themeButton.setAttribute("aria-label", t(dark ? "theme.toLight" : "theme.toDark"));
  $("#themeColor")?.setAttribute("content", dark ? "#101514" : "#fff7ec");
}

els.themeButton.addEventListener("click", () => {
  const next = currentTheme() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem("dalbit-theme-v1", next); } catch { /* storage unavailable */ }
  paintTheme();
});

function applyLanguage() {
  paintTheme();
  applyStatic();
  fillUnitSelects();
  els.langButton.textContent = t("lang.button");
  els.langButton.setAttribute("aria-label", t("lang.aria"));
  els.romanizationToggle.textContent = t(showRomanization ? "rom.hide" : "rom.show");
  els.today.textContent = new Intl.DateTimeFormat(getLang(), { weekday: "short", day: "2-digit", month: "short" }).format(new Date());
  if (readDeck.length === 0) buildReadDeck(); else { readRevealed = false; renderReading(); }
  updateDashboard();
  if (!els.quiz.hidden && session[current]) {
    if (answered) {
      const item = session[current];
      const rebuilt = buildExercise({ ...item, type: item.activeExercise.type }, curriculum);
      item.activeExercise = rebuilt;
      if (rebuilt.type !== "audio") els.prompt.textContent = rebuilt.prompt;
      if (rebuilt.type !== "typing") {
        deterministicOptions(rebuilt.options, item.word.id).forEach((option, index) => {
          const button = els.answers.children[index];
          if (!button) return;
          button.querySelector("span").textContent = option;
          button.classList.toggle("correct", option === rebuilt.answer);
        });
      }
      renderFeedbackText();
    } else {
      session[current].exercise = buildExercise(session[current], curriculum);
      renderQuestion();
    }
  }
}

els.langButton.addEventListener("click", () => setLang(getLang() === "es" ? "en" : "es"));
onLangChange(applyLanguage);
applyLanguage();
initAlphabet({ speak: (text) => speakText(text, t("voice.missingRead")) });
loadManifest().then(() => { renderVocabulary(); updateSessionPreview(); });

updateDashboard();
if (loaded.notice) showToast(loaded.notice);
