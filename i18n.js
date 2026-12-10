// Interface language (es / en). Spanish is the default.
const KEY = "dalbit-lang-v1";
export const LANGS = ["es", "en"];

function detect() {
  try {
    const saved = localStorage.getItem(KEY);
    if (LANGS.includes(saved)) return saved;
  } catch { /* storage unavailable */ }
  const nav = typeof navigator !== "undefined" ? String(navigator.language || "es") : "es";
  return nav.toLowerCase().startsWith("es") ? "es" : "en";
}

let current = detect();
const listeners = [];

export const getLang = () => current;

export function setLang(lang) {
  if (!LANGS.includes(lang) || lang === current) return;
  current = lang;
  try { localStorage.setItem(KEY, lang); } catch { /* storage unavailable */ }
  for (const listener of listeners) listener(lang);
}

export const onLangChange = (listener) => { listeners.push(listener); };

export const STRINGS = {
  es: {
    "meta.title": "Dalbit — Coreano en micro-sesiones",
    "meta.description": "Dalbit: vocabulario coreano para entender directos y música, en micro-sesiones diarias con repaso espaciado. Gratis y sin cuenta.",
    "nav.aria": "Navegación principal", "nav.read": "Lectura", "nav.type": "Teclear", "nav.progress": "Progreso", "nav.vocab": "Vocabulario",
    "brand.aria": "Dalbit, inicio", "lang.button": "EN", "lang.aria": "Switch to English", "theme.toDark": "Activar modo oscuro", "theme.toLight": "Activar modo claro",
    "today.aria": "Fecha de hoy",
    "hero.eyebrow": "COREANO · PRÁCTICA DIARIA", "hero.h1a": "Volver a avanzar.", "hero.h1b": "Sin hacerlo enorme.",
    "hero.lead": "Una sesión adaptada a lo que necesitás hoy: repaso pendiente, puntos débiles y pocas palabras nuevas.",
    "hero.time": "HASTA 8", "start.begin": "Empezar sesión", "start.continue": "Continuar practicando",
    "dash.aria": "Resumen de progreso", "dash.title": "ESTADO DE APRENDIZAJE", "dash.local": "LOCAL",
    "m.new": "nuevas", "m.learning": "aprendiendo", "m.mastered": "dominadas", "m.due": "para hoy", "m.accuracy": "precisión",
    "weekly.aria": "Actividad de los últimos siete días", "streak.line": "días de ritmo actual",
    "resume.due": (n) => `${n} palabra${n === 1 ? "" : "s"} pendiente${n === 1 ? "" : "s"} de repaso hoy.`,
    "resume.done": "La sesión diaria está completa. Podés consolidar un poco más.",
    "resume.fresh": "No hay deuda de repaso: hoy vas a sumar una base nueva.",
    "week.title": (key, n) => `${key}: ${n} sesión${n === 1 ? "" : "es"}`,
    "session.eyebrow": "SESIÓN DE HOY", "session.h2": "Reconocer. Recordar. Consolidar.",
    "session.h3": "Ocho decisiones pequeñas.", "session.startNow": "Iniciar ahora",
    "session.preview": (r, n) => `${r} repaso${r === 1 ? "" : "s"} y ${n} palabra${n === 1 ? "" : "s"} nueva${n === 1 ? "" : "s"}, sin duplicados.`,
    "ex.ko-to-es": "HANGUL → ESPAÑOL", "ex.es-to-ko": "ESPAÑOL → HANGUL", "ex.audio": "RECONOCIMIENTO AUDITIVO", "ex.typing": "ESCRITURA EN HANGUL",
    "ex.hint.audio": "Escuchá y elegí el significado.",
    "ex.hint.typing": "Usá el teclado coreano; la escritura aparece después de varias exposiciones.",
    "ex.hint.ko-to-es": "¿Qué significa esta palabra?", "ex.hint.es-to-ko": "¿Cómo se escribe en Hangul?",
    "audio.button": "▶ Escuchar", "audio.example": "▶ Frase", "audio.aria": "Escuchar palabra en coreano",
    "typing.label": "Escribí la palabra en Hangul", "typing.check": "Comprobar",
    "fb.right": "Correcto", "fb.wrong": "Todavía no",
    "fb.meansRight": (h, m) => `${h} significa “${m}”.`,
    "fb.meansWrong": (a, h, m) => `La respuesta correcta es ${a}. ${h} significa “${m}”.`,
    "fb.forvo": "🔊 Escuchar pronunciación nativa ↗", "fb.next": "Siguiente",
    "result.eyebrow": "SESIÓN COMPLETADA", "result.saved": "Sesión guardada.",
    "result.t1": "Excelente consolidación.", "result.t2": "Buen avance.", "result.t3": "La base ya está trabajando.",
    "result.text": (c, a) => `Acertaste ${c} de ${a}. Los errores ya quedaron adelantados para el próximo repaso.`,
    "result.another": "Otra micro-sesión", "result.back": "Volver al panel",
    "voice.missingSession": "Este navegador no tiene una voz coreana disponible. La sesión continúa en modo visual.",
    "voice.missingRead": "Este navegador no tiene una voz coreana disponible. Usá el enlace de pronunciación nativa.",
    "read.eyebrow": "LECTURA", "read.h2": "Leer en voz alta.", "unit.label": "Unidad", "all": "Todas",
    "read.note": "Mirá la palabra, leela en voz alta, y recién después revisá la pronunciación. Es práctica libre: no cuenta para el repaso.",
    "read.reveal": "Ver pronunciación y significado", "read.hide": "Ocultar", "read.native": "🔊 Nativos ↗", "read.next": "Siguiente",
    "type.eyebrow": "TECLEAR", "type.h2": "Escribir en coreano.",
    "type.note": "Practicá dónde está cada letra en el teclado coreano (두벌식). Funciona con tu teclado en cualquier distribución: no hace falta cambiarla.",
    "type.exercise": "Ejercicio", "type.vowels": "Vocales", "type.consonants": "Consonantes", "type.shift": "Con Shift (ㅃ ㅉ ㄸ ㄲ ㅆ ㅒ ㅖ)",
    "type.compound": "Vocales compuestas", "type.syllables": "Sílabas al azar", "type.words": "Palabras del vocabulario", "type.weak": "Mis teclas débiles",
    "type.hints": "Guía de teclas", "type.start": "Empezar ronda", "type.kbAria": "Teclado coreano de dos sets",
    "type.noWeak": "Todavía no hay teclas débiles registradas. Jugá otras rondas primero.",
    "type.done": "RONDA TERMINADA", "type.accuracy": "precisión", "type.cpm": "teclas / min", "type.record": " · récord", "type.errors": "errores",
    "type.hard": "Te costaron:", "type.clean": "Sin errores. Probá ocultar la guía de teclas.", "type.again": "Otra ronda",
    "type.stats": (r, k) => `${r} ${r === 1 ? "ronda" : "rondas"} · ${k} teclas`,
    "type.best": (n) => `Récord: ${n} teclas/min`, "type.noBest": "Sin récord todavía",
    "type.weakList": "Teclas a reforzar:", "type.weakNone": "Todavía no hay suficientes datos para detectar teclas débiles.",
    "progress.eyebrow": "PROGRESO REAL", "progress.h2": "Avance por unidad.", "progress.note": "Una palabra se considera dominada al alcanzar el nivel 5.",
    "unit.card": "UNIDAD", "unit.seen": "vistas", "unit.mastered": "dominadas",
    "vocab.eyebrow": "VOCABULARIO", "vocab.h2": "Tu mapa de palabras.", "vocab.status": "Estado",
    "status.seen": "Vistas", "status.all": "Todas", "status.learning": "En aprendizaje", "status.mastered": "Dominadas", "status.new": "Nuevas",
    "rom.show": "Mostrar romanización", "rom.hide": "Ocultar romanización",
    "vocab.empty": "Todavía no viste palabras. Empezá una sesión para construir este mapa.",
    "vocab.level": (name, n) => `${name} · nivel ${n}`, "vocab.forvoAria": (h) => `Escuchar a hablantes nativos de ${h} en Forvo (se abre en otra pestaña)`, "vocab.forvo": "🔊 Escuchar nativo ↗",
    "level.0": "nueva", "level.1": "inicial", "level.2": "aprendiendo", "level.3": "familiar", "level.4": "consolidada", "level.5": "dominada",
    "data.eyebrow": "DATOS LOCALES", "data.h2": "Tu progreso es tuyo.", "data.p": "Exportá una copia antes de cambiar de navegador o dispositivo.",
    "data.export": "Exportar JSON", "data.import": "Importar JSON", "data.reset": "Reiniciar progreso",
    "data.exported": "Copia de progreso exportada.", "data.confirmImport": "La importación reemplazará el progreso actual. ¿Querés continuar?",
    "data.imported": "Progreso importado correctamente.", "data.resetPrompt": "Para borrar todo el progreso, escribí REINICIAR.", "data.resetWord": "REINICIAR",
    "data.resetCancelled": "No se reinició el progreso: la confirmación no coincide.", "data.resetDone": "El progreso se reinició.",
    "footer.note": "El progreso se guarda solamente en este navegador.",
    "store.invalid": "El archivo no contiene un progreso de Dalbit compatible.", "store.unreadable": "El archivo JSON no se pudo leer.",
    "store.corrupt": (k) => `No se pudo leer el progreso. Se conservó una copia en ${k}.`, "store.migrated": "Tu progreso anterior se migró al nuevo motor de aprendizaje.",
    "store.legacyCorrupt": (k) => `El progreso anterior estaba dañado. Se conservó en ${k}.`,
    "daily.locale": "es"
  },
  en: {
    "meta.title": "Dalbit — Korean in micro-sessions",
    "meta.description": "Dalbit: Korean vocabulary for livestreams and music, in short daily sessions with spaced repetition. Free, no account needed.",
    "nav.aria": "Main navigation", "nav.read": "Reading", "nav.type": "Typing", "nav.progress": "Progress", "nav.vocab": "Vocabulary",
    "brand.aria": "Dalbit, home", "lang.button": "ES", "lang.aria": "Cambiar a español", "theme.toDark": "Switch to dark mode", "theme.toLight": "Switch to light mode",
    "today.aria": "Today's date",
    "hero.eyebrow": "KOREAN · DAILY PRACTICE", "hero.h1a": "Moving forward again.", "hero.h1b": "Without making it huge.",
    "hero.lead": "A session adapted to what you need today: pending reviews, weak spots and just a few new words.",
    "hero.time": "UP TO 8", "start.begin": "Start session", "start.continue": "Keep practicing",
    "dash.aria": "Progress summary", "dash.title": "LEARNING STATUS", "dash.local": "LOCAL",
    "m.new": "new", "m.learning": "learning", "m.mastered": "mastered", "m.due": "due today", "m.accuracy": "accuracy",
    "weekly.aria": "Activity over the last seven days", "streak.line": "day streak",
    "resume.due": (n) => `${n} word${n === 1 ? "" : "s"} due for review today.`,
    "resume.done": "Today's session is complete. You can consolidate a bit more.",
    "resume.fresh": "Nothing to review: today you'll build a new foundation.",
    "week.title": (key, n) => `${key}: ${n} session${n === 1 ? "" : "s"}`,
    "session.eyebrow": "TODAY'S SESSION", "session.h2": "Recognize. Recall. Consolidate.",
    "session.h3": "Eight small decisions.", "session.startNow": "Start now",
    "session.preview": (r, n) => `${r} review${r === 1 ? "" : "s"} and ${n} new word${n === 1 ? "" : "s"}, no duplicates.`,
    "ex.ko-to-es": "HANGUL → ENGLISH", "ex.es-to-ko": "ENGLISH → HANGUL", "ex.audio": "LISTENING RECOGNITION", "ex.typing": "HANGUL TYPING",
    "ex.hint.audio": "Listen and choose the meaning.",
    "ex.hint.typing": "Use the Korean keyboard; typing shows up after several exposures.",
    "ex.hint.ko-to-es": "What does this word mean?", "ex.hint.es-to-ko": "How is it written in Hangul?",
    "audio.button": "▶ Listen", "audio.example": "▶ Sentence", "audio.aria": "Listen to the Korean word",
    "typing.label": "Type the word in Hangul", "typing.check": "Check",
    "fb.right": "Correct", "fb.wrong": "Not yet",
    "fb.meansRight": (h, m) => `${h} means “${m}”.`,
    "fb.meansWrong": (a, h, m) => `The correct answer is ${a}. ${h} means “${m}”.`,
    "fb.forvo": "🔊 Hear native pronunciation ↗", "fb.next": "Next",
    "result.eyebrow": "SESSION COMPLETE", "result.saved": "Session saved.",
    "result.t1": "Excellent consolidation.", "result.t2": "Good progress.", "result.t3": "The foundation is taking shape.",
    "result.text": (c, a) => `You got ${c} of ${a} right. Your mistakes are already queued for the next review.`,
    "result.another": "Another micro-session", "result.back": "Back to dashboard",
    "voice.missingSession": "This browser has no Korean voice available. The session continues in visual mode.",
    "voice.missingRead": "This browser has no Korean voice available. Use the native pronunciation link.",
    "read.eyebrow": "READING", "read.h2": "Read aloud.", "unit.label": "Unit", "all": "All",
    "read.note": "Look at the word, read it aloud, and only then check the pronunciation. It's free practice: it doesn't count toward review.",
    "read.reveal": "Show pronunciation and meaning", "read.hide": "Hide", "read.native": "🔊 Native speakers ↗", "read.next": "Next",
    "type.eyebrow": "TYPING", "type.h2": "Type in Korean.",
    "type.note": "Practice where each letter sits on the Korean keyboard (두벌식). It works with your keyboard in any layout: no need to switch.",
    "type.exercise": "Exercise", "type.vowels": "Vowels", "type.consonants": "Consonants", "type.shift": "With Shift (ㅃ ㅉ ㄸ ㄲ ㅆ ㅒ ㅖ)",
    "type.compound": "Compound vowels", "type.syllables": "Random syllables", "type.words": "Vocabulary words", "type.weak": "My weak keys",
    "type.hints": "Key guide", "type.start": "Start round", "type.kbAria": "Korean two-set keyboard",
    "type.noWeak": "No weak keys recorded yet. Play a few other rounds first.",
    "type.done": "ROUND COMPLETE", "type.accuracy": "accuracy", "type.cpm": "keys / min", "type.record": " · record", "type.errors": "errors",
    "type.hard": "You struggled with:", "type.clean": "No mistakes. Try hiding the key guide.", "type.again": "Another round",
    "type.stats": (r, k) => `${r} ${r === 1 ? "round" : "rounds"} · ${k} keys`,
    "type.best": (n) => `Record: ${n} keys/min`, "type.noBest": "No record yet",
    "type.weakList": "Keys to practice:", "type.weakNone": "Not enough data yet to detect weak keys.",
    "progress.eyebrow": "REAL PROGRESS", "progress.h2": "Progress by unit.", "progress.note": "A word counts as mastered once it reaches level 5.",
    "unit.card": "UNIT", "unit.seen": "seen", "unit.mastered": "mastered",
    "vocab.eyebrow": "VOCABULARY", "vocab.h2": "Your word map.", "vocab.status": "Status",
    "status.seen": "Seen", "status.all": "All", "status.learning": "Learning", "status.mastered": "Mastered", "status.new": "New",
    "rom.show": "Show romanization", "rom.hide": "Hide romanization",
    "vocab.empty": "You haven't seen any words yet. Start a session to build this map.",
    "vocab.level": (name, n) => `${name} · level ${n}`, "vocab.forvoAria": (h) => `Hear native speakers say ${h} on Forvo (opens in a new tab)`, "vocab.forvo": "🔊 Hear native ↗",
    "level.0": "new", "level.1": "initial", "level.2": "learning", "level.3": "familiar", "level.4": "consolidated", "level.5": "mastered",
    "data.eyebrow": "LOCAL DATA", "data.h2": "Your progress is yours.", "data.p": "Export a copy before switching browsers or devices.",
    "data.export": "Export JSON", "data.import": "Import JSON", "data.reset": "Reset progress",
    "data.exported": "Progress backup exported.", "data.confirmImport": "Importing will replace your current progress. Continue?",
    "data.imported": "Progress imported successfully.", "data.resetPrompt": "To erase all progress, type RESET.", "data.resetWord": "RESET",
    "data.resetCancelled": "Progress was not reset: the confirmation didn't match.", "data.resetDone": "Progress has been reset.",
    "footer.note": "Progress is stored only in this browser.",
    "store.invalid": "The file does not contain compatible Dalbit progress.", "store.unreadable": "The JSON file could not be read.",
    "store.corrupt": (k) => `Your progress could not be read. A copy was kept in ${k}.`, "store.migrated": "Your previous progress was migrated to the new learning engine.",
    "store.legacyCorrupt": (k) => `Your previous progress was damaged. It was kept in ${k}.`,
    "daily.locale": "en"
  }
};

export function t(key, ...args) {
  const value = STRINGS[current][key] ?? STRINGS.es[key] ?? key;
  return typeof value === "function" ? value(...args) : value;
}

export function applyStatic(root = document) {
  document.documentElement.lang = current;
  document.title = t("meta.title");
  document.querySelector('meta[name="description"]')?.setAttribute("content", t("meta.description"));
  for (const el of root.querySelectorAll("[data-i18n]")) el.textContent = t(el.dataset.i18n);
  for (const el of root.querySelectorAll("[data-i18n-aria]")) el.setAttribute("aria-label", t(el.dataset.i18nAria));
}
