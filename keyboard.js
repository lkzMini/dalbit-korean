// Pure helpers for the typing trainer: Korean 2-set (두벌식) layout and syllable decomposition.
// Keys are identified by KeyboardEvent.code, so it works with any OS layout (English or Korean).

export const INITIALS = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
export const VOWELS = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
export const FINALS = ["", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];

const COMPOUND = {
  "ㅘ": "ㅗㅏ", "ㅙ": "ㅗㅐ", "ㅚ": "ㅗㅣ", "ㅝ": "ㅜㅓ", "ㅞ": "ㅜㅔ", "ㅟ": "ㅜㅣ", "ㅢ": "ㅡㅣ",
  "ㄳ": "ㄱㅅ", "ㄵ": "ㄴㅈ", "ㄶ": "ㄴㅎ", "ㄺ": "ㄹㄱ", "ㄻ": "ㄹㅁ", "ㄼ": "ㄹㅂ",
  "ㄽ": "ㄹㅅ", "ㄾ": "ㄹㅌ", "ㄿ": "ㄹㅍ", "ㅀ": "ㄹㅎ", "ㅄ": "ㅂㅅ"
};

export const KEY_ROWS = [
  { letters: "qwertyuiop", jamo: "ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ" },
  { letters: "asdfghjkl", jamo: "ㅁㄴㅇㄹㅎㅗㅓㅏㅣ" },
  { letters: "zxcvbnm", jamo: "ㅋㅌㅊㅍㅠㅜㅡ" }
];

// Shifted keys: letter -> jamo
export const SHIFT_JAMO = { q: "ㅃ", w: "ㅉ", e: "ㄸ", r: "ㄲ", t: "ㅆ", o: "ㅒ", p: "ㅖ" };

const JAMO_TO_KEY = {};
for (const row of KEY_ROWS) {
  [...row.letters].forEach((letter, index) => {
    JAMO_TO_KEY[row.jamo[index]] = { code: `Key${letter.toUpperCase()}`, letter, shift: false };
  });
}
for (const [letter, jamo] of Object.entries(SHIFT_JAMO)) {
  JAMO_TO_KEY[jamo] = { code: `Key${letter.toUpperCase()}`, letter, shift: true };
}

export function keyForJamo(jamo) {
  return JAMO_TO_KEY[jamo] || null;
}

// Letters (a-z) that have a different jamo with Shift. Other keys ignore Shift.
export const SHIFTABLE_CODES = new Set(Object.keys(SHIFT_JAMO).map((letter) => `Key${letter.toUpperCase()}`));

function jamoSteps(jamo) {
  return [...(COMPOUND[jamo] || jamo)].map((part) => ({ jamo: part, ...JAMO_TO_KEY[part] }));
}

// Text -> list of { char, steps: [{ jamo, code, letter, shift }] }. Unsupported characters are skipped.
export function toBlocks(text) {
  const blocks = [];
  for (const char of text) {
    const index = char.charCodeAt(0) - 0xac00;
    let steps = [];
    if (index >= 0 && index < 11172) {
      steps = [
        ...jamoSteps(INITIALS[Math.floor(index / 588)]),
        ...jamoSteps(VOWELS[Math.floor((index % 588) / 28)]),
        ...(index % 28 ? jamoSteps(FINALS[index % 28]) : [])
      ];
    } else if (JAMO_TO_KEY[char] || COMPOUND[char]) {
      steps = jamoSteps(char);
    } else if (char === " ") {
      steps = [{ jamo: " ", code: "Space", letter: " ", shift: false }];
    }
    if (steps.length) blocks.push({ char, steps });
  }
  return blocks;
}

export function matchesKey(step, event) {
  if (event.code !== step.code) return false;
  if (!SHIFTABLE_CODES.has(step.code)) return true;
  return Boolean(event.shiftKey) === step.shift;
}

// Per-jamo stats: { "ㄱ": { hit, miss } }
export function recordKey(stats, jamo, ok) {
  const entry = stats[jamo] || { hit: 0, miss: 0 };
  return { ...stats, [jamo]: { hit: entry.hit + (ok ? 1 : 0), miss: entry.miss + (ok ? 0 : 1) } };
}

// Jamo with the highest miss rate (needs at least `minTries` attempts and at least one miss).
export function weakJamo(stats, count = 6, minTries = 3) {
  return Object.entries(stats)
    .map(([jamo, { hit, miss }]) => ({ jamo, tries: hit + miss, rate: miss / Math.max(1, hit + miss), miss }))
    .filter((item) => item.tries >= minTries && item.miss > 0 && JAMO_TO_KEY[item.jamo])
    .sort((a, b) => b.rate - a.rate || b.miss - a.miss)
    .slice(0, count)
    .map((item) => item.jamo);
}

export const DRILLS = {
  vowels: { label: "Vocales", items: "ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣㅐㅔ" },
  consonants: { label: "Consonantes", items: "ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ" },
  shift: { label: "Con Shift (ㅃ ㅉ ㄸ ㄲ ㅆ ㅒ ㅖ)", items: "ㅃㅉㄸㄲㅆㅒㅖ" },
  compound: { label: "Vocales compuestas", items: "ㅘㅙㅚㅝㅞㅟㅢ" }
};

const SYLLABLE_INITIALS = "ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ";
const SYLLABLE_VOWELS = "ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣㅐㅔ";
const SYLLABLE_FINALS = ["", "", "ㄴ", "ㄹ", "ㅁ", "ㅇ", "ㅂ", "ㄱ"];

export function composeSyllable(initial, vowel, final = "") {
  const lead = INITIALS.indexOf(initial);
  const mid = VOWELS.indexOf(vowel);
  const tail = FINALS.indexOf(final);
  if (lead < 0 || mid < 0 || tail < 0) return "";
  return String.fromCharCode(0xac00 + lead * 588 + mid * 28 + tail);
}

export function randomSyllable(random = Math.random) {
  const pick = (list) => list[Math.floor(random() * list.length)];
  return composeSyllable(pick(SYLLABLE_INITIALS), pick(SYLLABLE_VOWELS), pick(SYLLABLE_FINALS));
}

export function shuffle(list, random = Math.random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
