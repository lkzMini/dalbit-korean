// Hangul alphabet data and pure helpers for the "Primeros pasos" section (no DOM here, so it is testable).
import { FINALS, INITIALS, VOWELS, composeSyllable, shuffle } from "./keyboard.js";

export const GROUPS = ["vowels", "consonants", "tense", "combined"];

// [jamo, group, romanization, es tip, en tip, example word id]
const RAW = [
  ["ㅏ", "vowels", "a", "Como la «a» de «casa».", "Like the «a» in «father».", "k5-08"],
  ["ㅑ", "vowels", "ya", "Como «ya» en «yate».", "Like «ya» in «yard».", null],
  ["ㅓ", "vowels", "eo", "Una «o» con la boca bien abierta y los labios relajados, cerca de «a». No existe igual en español.", "Like the «u» in «cup»: mouth open, lips relaxed.", "k5-03"],
  ["ㅕ", "vowels", "yeo", "Como ㅓ, con una «y» delante.", "Like ㅓ with a «y» in front.", "k2-08"],
  ["ㅗ", "vowels", "o", "Como la «o» de «sol».", "Like the «o» in «go», but short and without the glide.", "k5-01"],
  ["ㅛ", "vowels", "yo", "Como «yo» en «yoga».", "Like «yo» in «yoga».", "k1-09"],
  ["ㅜ", "vowels", "u", "Como la «u» de «luna».", "Like the «oo» in «moon».", "k3-03"],
  ["ㅠ", "vowels", "yu", "Como «yu» en «yuyo».", "Like «you».", null],
  ["ㅡ", "vowels", "eu", "Una «u» sin redondear los labios: sonreí y decí «u».", "Smile and say «oo» without rounding your lips.", "k3-08"],
  ["ㅣ", "vowels", "i", "Como la «i» de «sí».", "Like the «ee» in «see».", "k5-04"],

  ["ㄱ", "consonants", "g / k", "Entre «g» y «k»: más «g» entre vocales, más «k» al empezar. Al final de una sílaba suena «k».", "Between «g» and «k»: more «g» between vowels, more «k» at the start. At the end of a syllable it sounds like «k».", "k3-04"],
  ["ㄴ", "consonants", "n", "Como la «n» de «nube».", "Like the «n» in «nose».", "k3-01"],
  ["ㄷ", "consonants", "d / t", "Entre «d» y «t»: más «d» entre vocales, más «t» al empezar. Al final suena «t».", "Between «d» and «t»: more «d» between vowels, more «t» at the start. At the end it sounds like «t».", "k6-10"],
  ["ㄹ", "consonants", "r / l", "Entre la «r» suave de «pero» y la «l». Al final de una sílaba suena «l».", "Between the soft «r» of «butter» and an «l». At the end of a syllable it sounds like «l».", "k2-02"],
  ["ㅁ", "consonants", "m", "Como la «m» de «mamá».", "Like the «m» in «mom».", "k3-03"],
  ["ㅂ", "consonants", "b / p", "Entre «b» y «p»: más «b» entre vocales, más «p» al empezar. Al final suena «p».", "Between «b» and «p»: more «b» between vowels, more «p» at the start. At the end it sounds like «p».", "k5-10"],
  ["ㅅ", "consonants", "s", "Como la «s» de «sol». Antes de ㅣ suena como una «sh» suave.", "Like the «s» in «sun». Before ㅣ it sounds like a soft «sh».", "k2-07"],
  ["ㅇ", "consonants", "– / ng", "Al comienzo de una sílaba no suena: solo ocupa el lugar de la consonante. Al final suena «ng», como en «ring».", "At the start of a syllable it is silent: it just holds the consonant's place. At the end it sounds like «ng» in «sing».", "k2-08"],
  ["ㅈ", "consonants", "j", "Una «ch» suave y sonora, entre «ch» y «y».", "Like the «j» in «jam», a bit softer.", "k5-06"],
  ["ㅊ", "consonants", "ch", "Como la «ch» de «chico», pero soltando un soplo fuerte de aire.", "Like the «ch» in «chin», with a strong puff of air.", "k3-02"],
  ["ㅋ", "consonants", "k", "Como la «k» de «kilo», con un soplo fuerte de aire.", "Like the «k» in «kite», with a strong puff of air.", "k3-06"],
  ["ㅌ", "consonants", "t", "Como la «t» de «tela», con un soplo fuerte de aire.", "Like the «t» in «top», with a strong puff of air.", "k3-06"],
  ["ㅍ", "consonants", "p", "Como la «p» de «pato», con un soplo fuerte de aire.", "Like the «p» in «pen», with a strong puff of air.", "k2-10"],
  ["ㅎ", "consonants", "h", "Una «h» aspirada suave, como en inglés «hat». No es una «j» fuerte.", "A soft breathy «h», like in «hat».", "k5-05"],

  ["ㄲ", "tense", "kk", "Una «k» tensa y firme, sin soltar aire.", "A tight, firm «k» with no puff of air.", "k5-07"],
  ["ㄸ", "tense", "tt", "Una «t» tensa y firme, sin soltar aire.", "A tight, firm «t» with no puff of air.", null],
  ["ㅃ", "tense", "pp", "Una «p» tensa y firme, sin soltar aire.", "A tight, firm «p» with no puff of air.", "k4-09"],
  ["ㅆ", "tense", "ss", "Una «s» más larga y tensa.", "A longer, tenser «s».", "k4-10"],
  ["ㅉ", "tense", "jj", "Una «ch» tensa y firme, sin soltar aire.", "A tight, firm «ch» with no puff of air.", "k6-03"],

  ["ㅐ", "combined", "ae", "Una «e» abierta, como en «perro».", "Like the «e» in «bed».", "k5-02"],
  ["ㅔ", "combined", "e", "Como la «e» de «mesa». Hoy suena casi igual que ㅐ.", "Like the «e» in «met». Today it sounds almost the same as ㅐ.", "k6-01"],
  ["ㅒ", "combined", "yae", "ㅐ con una «y» delante. Es poco frecuente.", "ㅐ with a «y» in front. It is rare.", null],
  ["ㅖ", "combined", "ye", "Como «ye» en «yeso».", "Like «ye» in «yes».", "k4-09"],
  ["ㅘ", "combined", "wa", "ㅗ + ㅏ: como «ua» en «agua».", "ㅗ + ㅏ: like «wa» in «water».", "k1-08"],
  ["ㅙ", "combined", "wae", "ㅗ + ㅐ: como «ue» abierta, en «hueco».", "ㅗ + ㅐ: like «we» in «wet».", "k1-07"],
  ["ㅚ", "combined", "oe", "ㅗ + ㅣ: hoy suena como «we».", "ㅗ + ㅣ: today it sounds like «we».", null],
  ["ㅝ", "combined", "wo", "ㅜ + ㅓ: como «wo» en «won».", "ㅜ + ㅓ: like «wo» in «won».", "k1-05"],
  ["ㅞ", "combined", "we", "ㅜ + ㅔ: como «ue» en «huevo».", "ㅜ + ㅔ: like «we» in «wet».", null],
  ["ㅟ", "combined", "wi", "ㅜ + ㅣ: como «ui» en «Luis».", "ㅜ + ㅣ: like «wee» in «week».", "k4-08"],
  ["ㅢ", "combined", "ui", "ㅡ + ㅣ dichas seguidas, rápido.", "ㅡ + ㅣ said quickly in a row.", null]
];

const VOWEL_GROUPS = new Set(["vowels", "combined"]);

export const letters = RAW.map(([jamo, group, rom, es, en, example]) => {
  const kind = VOWEL_GROUPS.has(group) ? "vowel" : "consonant";
  return { jamo, group, kind, rom, tip: { es, en }, example, sample: kind === "vowel" ? composeSyllable("ㅇ", jamo) : composeSyllable(jamo, "ㅏ") };
});

export const lettersByGroup = (group) => letters.filter((letter) => letter.group === group);
export const letterByJamo = new Map(letters.map((letter) => [letter.jamo, letter]));

/** Splits a precomposed syllable into { lead, vowel, tail } jamo, or null when it is not a Hangul syllable. */
export function decompose(char) {
  const index = char.charCodeAt(0) - 0xac00;
  if (!(index >= 0 && index < 11172)) return null;
  return { lead: INITIALS[Math.floor(index / 588)], vowel: VOWELS[Math.floor((index % 588) / 28)], tail: FINALS[index % 28] };
}

export function syllableContains(char, jamo) {
  const parts = decompose(char);
  return Boolean(parts) && (parts.lead === jamo || parts.vowel === jamo || parts.tail === jamo);
}

// ---------- Syllable builder ----------
const INITIAL_ROM = { ㄱ: "g", ㄲ: "kk", ㄴ: "n", ㄷ: "d", ㄸ: "tt", ㄹ: "r", ㅁ: "m", ㅂ: "b", ㅃ: "pp", ㅅ: "s", ㅆ: "ss", ㅇ: "", ㅈ: "j", ㅉ: "jj", ㅊ: "ch", ㅋ: "k", ㅌ: "t", ㅍ: "p", ㅎ: "h" };
const FINAL_ROM = { ㄱ: "k", ㄴ: "n", ㄷ: "t", ㄹ: "l", ㅁ: "m", ㅂ: "p", ㅇ: "ng" };

export const BUILDER_INITIALS = [...INITIALS];
export const BUILDER_VOWELS = [...VOWELS];
export const BUILDER_FINALS = ["ㄴ", "ㄹ", "ㅁ", "ㅂ", "ㄱ", "ㅇ"];

export function romanizeSyllable(initial, vowel, final = "") {
  const vowelRom = letterByJamo.get(vowel)?.rom;
  if (vowelRom === undefined || INITIAL_ROM[initial] === undefined) return "";
  return `${INITIAL_ROM[initial]}${vowelRom}${final ? FINAL_ROM[final] ?? "" : ""}`;
}

/** Where the vowel sits relative to the consonant: "right", "below" or "wrap". */
export function vowelLayout(vowel) {
  if ("ㅗㅛㅜㅠㅡ".includes(vowel)) return "below";
  if ("ㅘㅙㅚㅝㅞㅟㅢ".includes(vowel)) return "wrap";
  return "right";
}

export function buildSyllable(initial, vowel, final = "") {
  return { text: composeSyllable(initial, vowel, final), rom: romanizeSyllable(initial, vowel, final), layout: vowelLayout(vowel) };
}

// ---------- Recognition quiz ----------
export const QUIZ_POOLS = {
  basic: (letter) => letter.group === "vowels" || letter.group === "consonants",
  vowels: (letter) => letter.group === "vowels",
  consonants: (letter) => letter.group === "consonants",
  all: () => true
};

/** Builds `count` questions: a letter and four romanization options (one correct, same kind of letter). */
export function buildQuiz(pool = "basic", count = 8, random = Math.random) {
  const filter = QUIZ_POOLS[pool] || QUIZ_POOLS.basic;
  const candidates = letters.filter(filter);
  return shuffle(candidates, random).slice(0, count).map((letter) => {
    const rivals = shuffle(candidates.filter((other) => other.kind === letter.kind && other.rom !== letter.rom), random).slice(0, 3);
    return { letter, options: shuffle([letter, ...rivals], random).map((item) => item.rom), answer: letter.rom };
  });
}
